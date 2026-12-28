from utils.api import serializers

from .models import ProblemList


class CreateProblemListSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=100)
    description = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    visible = serializers.BooleanField(required=False, default=True)
    problem_ids = serializers.ListField(child=serializers.IntegerField(), required=False, default=list)


class EditProblemListSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    title = serializers.CharField(max_length=100)
    description = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    visible = serializers.BooleanField()


class AddProblemListItemsSerializer(serializers.Serializer):
    list_id = serializers.IntegerField()
    problem_ids = serializers.ListField(child=serializers.IntegerField(), allow_empty=False)


class ReorderProblemListItemsSerializer(serializers.Serializer):
    list_id = serializers.IntegerField()
    # [{problem_id: int, order: int}, ...]
    items = serializers.ListField(child=serializers.DictField(), allow_empty=False)


class OrderProblemListsSerializer(serializers.Serializer):
    # 题单 id 按期望展示顺序排列，越靠前 sort_order 越大
    ids = serializers.ListField(child=serializers.IntegerField(), allow_empty=False)
