from django.db import migrations


def ensure_podcast_category(apps, schema_editor):
    Category = apps.get_model("audio", "Category")
    if Category.objects.filter(slug="podcast").exists():
        return
    # Avoid unique-title conflicts on installations that already added this manually.
    if Category.objects.filter(title="پادکست").exists():
        return
    Category.objects.create(title="پادکست", slug="podcast")


class Migration(migrations.Migration):
    dependencies = [("audio", "0003_podcastseries_audiotrack_series")]
    operations = [migrations.RunPython(ensure_podcast_category, migrations.RunPython.noop)]
