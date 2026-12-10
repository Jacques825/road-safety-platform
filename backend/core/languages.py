"""
The platform's content languages, defined once and imported everywhere.

Why choices instead of a Language database table? There are exactly three
languages, and adding a fourth is never "just a database row": it also
needs translated interface files in the frontend and reviewed legal
terminology. Keeping them in code makes that change explicit and reviewed.
"""

from django.db import models


class Language(models.TextChoices):
    KINYARWANDA = "rw", "Ikinyarwanda"
    ENGLISH = "en", "English"
    FRENCH = "fr", "Français"


DEFAULT_LANGUAGE = Language.KINYARWANDA
