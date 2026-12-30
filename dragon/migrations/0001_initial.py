import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ("account", "0015_user_reg_status"),
    ]

    operations = [
        migrations.CreateModel(
            name="UserDragon",
            fields=[
                ("user", models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, primary_key=True, serialize=False, to="account.user")),
                ("streak_days", models.IntegerField(default=0)),
                ("best_streak", models.IntegerField(default=0)),
                ("last_checkin_date", models.DateField(null=True)),
                ("today_ac_count", models.IntegerField(default=0)),
                ("today_date", models.DateField(null=True)),
                ("coins_today", models.IntegerField(default=0)),
                ("coins_date", models.DateField(null=True)),
                ("stage", models.SmallIntegerField(default=0)),
                ("starved_at", models.DateTimeField(null=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={"db_table": "user_dragon"},
        ),
    ]
