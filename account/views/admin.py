import os
import re
import xlsxwriter

from django.db import transaction, IntegrityError
from django.db.models import Q
from django.http import HttpResponse
from django.contrib.auth.hashers import make_password

from submission.models import Submission
from utils.api import APIView, validate_serializer
from utils.shortcuts import rand_str

from ..decorators import super_admin_required, admin_role_required
from ..models import AdminType, ProblemListPermission, ProblemPermission, User, UserProfile
from ..serializers import EditUserSerializer, UserAdminSerializer, GenerateUserSerializer
from ..serializers import ImportUserSeralizer


class UserAdminAPI(APIView):
    @validate_serializer(ImportUserSeralizer)
    @super_admin_required
    def post(self, request):
        """
        Import User
        """
        data = request.data["users"]

        user_list = []
        for user_data in data:
            if len(user_data) != 4 or len(user_data[0]) > 32:
                return self.error(f"Error occurred while processing data '{user_data}'")
            user_list.append(User(username=user_data[0], password=make_password(user_data[1]), email=user_data[2]))

        try:
            with transaction.atomic():
                ret = User.objects.bulk_create(user_list)
                UserProfile.objects.bulk_create([UserProfile(user=ret[i], real_name=data[i][3]) for i in range(len(ret))])
            return self.success()
        except IntegrityError as e:
            # Extract detail from exception message
            #    duplicate key value violates unique constraint "user_username_key"
            #    DETAIL:  Key (username)=(root11) already exists.
            return self.error(str(e).split("\n")[1])

    @validate_serializer(EditUserSerializer)
    @super_admin_required
    def put(self, request):
        """
        Edit user api
        """
        data = request.data
        try:
            user = User.objects.get(id=data["id"])
        except User.DoesNotExist:
            return self.error("User does not exist")
        if User.objects.filter(username=data["username"].lower()).exclude(id=user.id).exists():
            return self.error("Username already exists")
        if User.objects.filter(email=data["email"].lower()).exclude(id=user.id).exists():
            return self.error("Email already exists")

        pre_username = user.username
        user.username = data["username"].lower()
        user.email = data["email"].lower()
        user.admin_type = data["admin_type"]
        user.is_disabled = data["is_disabled"]

        if data["admin_type"] == AdminType.ADMIN:
            user.problem_permission = data["problem_permission"]
            user.problem_list_permission = data.get("problem_list_permission",
                                                    ProblemListPermission.NONE)
        elif data["admin_type"] == AdminType.SUPER_ADMIN:
            user.problem_permission = ProblemPermission.ALL
            user.problem_list_permission = ProblemListPermission.ALL
        else:
            user.problem_permission = ProblemPermission.NONE
            user.problem_list_permission = ProblemListPermission.NONE

        if data["password"]:
            user.set_password(data["password"])

        if data["open_api"]:
            # Avoid reset user appkey after saving changes
            if not user.open_api:
                user.open_api_appkey = rand_str()
        else:
            user.open_api_appkey = None
        user.open_api = data["open_api"]

        if data["two_factor_auth"]:
            # Avoid reset user tfa_token after saving changes
            if not user.two_factor_auth:
                user.tfa_token = rand_str()
        else:
            user.tfa_token = None

        user.two_factor_auth = data["two_factor_auth"]

        user.save()
        if pre_username != user.username:
            Submission.objects.filter(username=pre_username).update(username=user.username)

        UserProfile.objects.filter(user=user).update(real_name=data["real_name"])
        return self.success(UserAdminSerializer(user).data)

    @super_admin_required
    def get(self, request):
        """
        User list api / Get user by id
        """
        user_id = request.GET.get("id")
        if user_id:
            try:
                user = User.objects.get(id=user_id)
            except User.DoesNotExist:
                return self.error("User does not exist")
            return self.success(UserAdminSerializer(user).data)

        # 待审核/已拒绝的注册学员不进用户列表（在「待通过的注册学员」审批卡中处理）
        user = User.objects.all().exclude(reg_status__in=["pending", "rejected"]).order_by("-create_time")

        keyword = request.GET.get("keyword", None)
        if keyword:
            user = user.filter(Q(username__icontains=keyword) |
                               Q(userprofile__real_name__icontains=keyword) |
                               Q(email__icontains=keyword))
        return self.success(self.paginate_data(request, user, UserAdminSerializer))

    @super_admin_required
    def delete(self, request):
        id = request.GET.get("id")
        if not id:
            return self.error("Invalid Parameter, id is required")
        ids = id.split(",")
        if str(request.user.id) in ids:
            return self.error("Current user can not be deleted")
        User.objects.filter(id__in=ids).delete()
        return self.success()


class GenerateUserAPI(APIView):
    @super_admin_required
    def get(self, request):
        """
        download users excel
        """
        file_id = request.GET.get("file_id")
        if not file_id:
            return self.error("Invalid Parameter, file_id is required")
        if not re.match(r"^[a-zA-Z0-9]+$", file_id):
            return self.error("Illegal file_id")
        file_path = f"/tmp/{file_id}.xlsx"
        if not os.path.isfile(file_path):
            return self.error("File does not exist")
        with open(file_path, "rb") as f:
            raw_data = f.read()
        os.remove(file_path)
        response = HttpResponse(raw_data)
        response["Content-Disposition"] = "attachment; filename=users.xlsx"
        response["Content-Type"] = "application/xlsx"
        return response

    @validate_serializer(GenerateUserSerializer)
    @super_admin_required
    def post(self, request):
        """
        Generate User
        """
        data = request.data
        number_max_length = max(len(str(data["number_from"])), len(str(data["number_to"])))
        if number_max_length + len(data["prefix"]) + len(data["suffix"]) > 32:
            return self.error("Username should not more than 32 characters")
        if data["number_from"] > data["number_to"]:
            return self.error("Start number must be lower than end number")

        file_id = rand_str(8)
        filename = f"/tmp/{file_id}.xlsx"
        workbook = xlsxwriter.Workbook(filename)
        worksheet = workbook.add_worksheet()
        worksheet.set_column("A:B", 20)
        worksheet.write("A1", "Username")
        worksheet.write("B1", "Password")
        i = 1

        user_list = []
        for number in range(data["number_from"], data["number_to"] + 1):
            raw_password = rand_str(data["password_length"])
            user = User(username=f"{data['prefix']}{number}{data['suffix']}", password=make_password(raw_password))
            user.raw_password = raw_password
            user_list.append(user)

        try:
            with transaction.atomic():

                ret = User.objects.bulk_create(user_list)
                UserProfile.objects.bulk_create([UserProfile(user=user) for user in ret])
                for item in user_list:
                    worksheet.write_string(i, 0, item.username)
                    worksheet.write_string(i, 1, item.raw_password)
                    i += 1
                workbook.close()
                return self.success({"file_id": file_id})
        except IntegrityError as e:
            # Extract detail from exception message
            #    duplicate key value violates unique constraint "user_username_key"
            #    DETAIL:  Key (username)=(root11) already exists.
            return self.error(str(e).split("\n")[1])


class AdminAdjustCoinAPI(APIView):
    @super_admin_required
    def post(self, request):
        from django.db import transaction as _tx
        user_id = request.data.get("user_id")
        delta = request.data.get("delta")
        set_value = request.data.get("coin")
        try:
            with _tx.atomic():
                profile = UserProfile.objects.select_for_update().get(user_id=user_id)
                if set_value is not None:
                    profile.coin = int(set_value)
                elif delta is not None:
                    profile.coin = (profile.coin or 0) + int(delta)
                else:
                    return self.error("参数错误")
                profile.save(update_fields=["coin"])
        except UserProfile.DoesNotExist:
            return self.error("用户不存在")
        return self.success({"coin": profile.coin})


class UserSingleCreateAPI(APIView):
    """
    单个生成用户：用户名/真实姓名/密码 -> 普通用户（可直接登录，无需审批）
    """
    @admin_role_required
    def post(self, request):
        import re
        username = (request.data.get("username") or "").strip()
        real_name = (request.data.get("real_name") or "").strip()
        password = str(request.data.get("password") or "")
        if not re.match(r"^[a-zA-Z0-9_]{3,20}$", username):
            return self.error("用户名需为3-20位字母、数字或下划线")
        if not real_name or len(real_name) > 50:
            return self.error("请填写真实姓名（50字以内）")
        if len(password) < 6 or len(password) > 20:
            return self.error("密码长度需在6-20位之间")
        if User.objects.filter(username__iexact=username).exists():
            return self.error("用户名已存在")
        user = User.objects.create(username=username, email=None, reg_status="approved")
        user.set_password(password)
        user.save()
        UserProfile.objects.create(user=user, real_name=real_name)
        return self.success({"id": user.id, "username": username})


class UserApprovalAPI(APIView):
    """
    注册审批：待通过/已拒绝学员列表 + 通过/拒绝/撤回
    """
    @admin_role_required
    def get(self, request):
        users = list(User.objects.filter(reg_status__in=["pending", "rejected"]).order_by(
            "-create_time")[:200])
        users.sort(key=lambda u: 0 if u.reg_status == "pending" else 1)
        return self.success([{
            "id": u.id,
            "username": u.username,
            "email": u.email,
            "create_time": u.create_time.strftime("%Y-%m-%d %H:%M:%S") if u.create_time else "",
            "reg_status": u.reg_status,
            "reg_note": u.reg_note or "",
        } for u in users])

    @admin_role_required
    def post(self, request):
        action = request.data.get("action")
        user_ids = request.data.get("user_ids") or []
        note = (request.data.get("note") or "").strip()
        if action not in ("approve", "reject", "reset") or not user_ids:
            return self.error("参数错误")
        if action == "reject" and not note:
            return self.error("请填写拒绝原因")
        if len(note) > 200:
            note = note[:200]
        status = {"approve": "approved", "reject": "rejected", "reset": "pending"}[action]
        updated = User.objects.filter(id__in=user_ids).update(reg_status=status, reg_note=note if action == "reject" else None)
        return self.success({"updated": updated})
