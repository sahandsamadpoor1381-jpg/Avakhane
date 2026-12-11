from django.core.exceptions import ValidationError
from PIL import Image, UnidentifiedImageError
from mutagen.mp3 import MP3
from mutagen import MutagenError

MAX_MP3_BYTES = 50 * 1024 * 1024
MAX_COVER_BYTES = 3 * 1024 * 1024


def validate_mp3_upload(uploaded):
    if not uploaded.name.lower().endswith(".mp3"):
        raise ValidationError("Only MP3 files are accepted.")
    if uploaded.size > MAX_MP3_BYTES:
        raise ValidationError("MP3 files must be at most 50 MiB.")
    if uploaded.size == 0:
        raise ValidationError("The MP3 file is empty.")
    position = uploaded.tell()
    try:
        uploaded.seek(0)
        metadata = MP3(uploaded)
        if metadata.info.length <= 0:
            raise ValidationError("The MP3 file contains no playable audio.")
    except (MutagenError, OSError, ValueError, EOFError) as exc:
        raise ValidationError("The uploaded file is not a valid MP3.") from exc
    finally:
        uploaded.seek(position)


def validate_cover_upload(uploaded):
    if uploaded.size > MAX_COVER_BYTES:
        raise ValidationError("Cover images must be at most 3 MiB.")
    position = uploaded.tell()
    try:
        uploaded.seek(0)
        with Image.open(uploaded) as image:
            if image.format not in {"JPEG", "PNG", "WEBP"}:
                raise ValidationError("Cover must be JPEG, PNG or WebP.")
            image.verify()
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ValidationError("The cover image is not valid.") from exc
    finally:
        uploaded.seek(position)
