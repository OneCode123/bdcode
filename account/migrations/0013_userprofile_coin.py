# -*- coding: utf-8 -*-
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("account", "0012_userprofile_language"),
    ]

    operations = [
        migrations.AddField(
            model_name="userprofile",
            name="coin",
            field=models.IntegerField(default=0),
        ),
    ]
