from account.decorators import login_required
from utils.api import APIView

from .services import get_status


class DragonStatusAPI(APIView):
    @login_required
    def get(self, request):
        return self.success(get_status(request.user.id))
