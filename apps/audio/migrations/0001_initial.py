from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
import apps.audio.validators


class Migration(migrations.Migration):
    initial = True
    dependencies = [migrations.swappable_dependency(settings.AUTH_USER_MODEL)]

    operations = [
        migrations.CreateModel(
            name="Category",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("title", models.CharField(max_length=80, unique=True)),
                ("slug", models.SlugField(max_length=80, unique=True)),
            ],
            options={"ordering": ["title"], "verbose_name_plural": "Categories"},
        ),
        migrations.CreateModel(
            name="AudioTrack",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("title", models.CharField(max_length=160)),
                ("description", models.TextField(blank=True)),
                ("kind", models.CharField(choices=[("music", "موسیقی"), ("podcast", "پادکست"), ("other", "سایر")], default="music", max_length=16)),
                ("status", models.CharField(choices=[("draft", "پیش‌نویس"), ("published", "منتشرشده")], db_index=True, default="draft", max_length=16)),
                ("audio_file", models.FileField(upload_to="audio/%Y/%m/", validators=[apps.audio.validators.validate_mp3_upload])),
                ("cover", models.ImageField(blank=True, upload_to="covers/%Y/%m/", validators=[apps.audio.validators.validate_cover_upload])),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("category", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="tracks", to="audio.category")),
                ("owner", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="audio_tracks", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["-created_at", "-id"]},
        ),
    ]
