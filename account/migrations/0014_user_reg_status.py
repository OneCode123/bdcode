from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("account", "0013_userprofile_coin"),
    ]

    operations = [
        migrations.AddField(
            model_name="user",
            name="reg_status",
            field=models.TextField(default="approved"),
        ),
        migrations.AddField(
            model_name="user",
            name="reg_note",
            field=models.TextField(null=True),
        ),
    ]
