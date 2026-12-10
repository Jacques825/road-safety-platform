"""
Safe image uploads.

* Only raster formats Pillow can verify (PNG, JPEG, WebP). SVG is refused
  on purpose: an SVG file can contain JavaScript.
* Size limit, so one upload cannot fill the disk.
* Files are renamed to a random UUID, so user-supplied names never reach
  the file system and file URLs cannot be guessed.
"""

import uuid
from pathlib import Path

from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator

MAX_IMAGE_BYTES = 2 * 1024 * 1024  # 2 MB
ALLOWED_IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp"]


def validate_image_size(file):
    if file.size > MAX_IMAGE_BYTES:
        raise ValidationError("Images must be 2 MB or smaller.")


IMAGE_VALIDATORS = [FileExtensionValidator(ALLOWED_IMAGE_EXTENSIONS), validate_image_size]


class RandomName:
    """upload_to callable: <folder>/<uuid>.<ext>. A class (not a lambda) so
    Django migrations can serialise it."""

    def __init__(self, folder):
        self.folder = folder

    def __call__(self, instance, filename):
        extension = Path(filename).suffix.lower()
        return f"{self.folder}/{uuid.uuid4().hex}{extension}"

    def deconstruct(self):
        return ("core.uploads.RandomName", (self.folder,), {})
