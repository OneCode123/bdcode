from account.decorators import admin_role_required, login_required
from utils.api import APIView

from .services import get_status, set_stage_debug


class DragonStatusAPI(APIView):
    @login_required
    def get(self, request):
        return self.success(get_status(request.user.id))


class DragonSetAPI(APIView):
    """超管/管理员形态调试开关（仅作用于自己的龙）"""

    @admin_role_required
    def post(self, request):
        try:
            stage = int(request.data.get("stage"))
        except (TypeError, ValueError):
            return self.error("参数错误")
        if stage < 0 or stage > 5:
            return self.error("参数错误")
        set_stage_debug(request.user.id, stage)
        return self.success(get_status(request.user.id))
