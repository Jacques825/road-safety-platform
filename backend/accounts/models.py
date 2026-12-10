from django.contrib.auth.models import AbstractUser
from django.db import models
from django.db.models.functions import Lower

from core.languages import DEFAULT_LANGUAGE, Language

from .managers import UserManager


class User(AbstractUser):
    """
    The platform's user account.

    Logs in with email (no username). `role` controls what a person is
    ALLOWED to do (permissions). `track` says whether a learner is preparing
    for a licence or refreshing as a licensed driver: it changes what we
    recommend, never what they are allowed to do.
    """

    class Role(models.TextChoices):
        LEARNER = "learner", "Learner"
        INSTRUCTOR = "instructor", "Instructor"
        ADMIN = "admin", "Administrator"

    class Track(models.TextChoices):
        BEGINNER = "beginner", "Preparing for a licence"
        LICENSED_DRIVER = "licensed_driver", "Licensed driver refreshing knowledge"

    username = None
    email = models.EmailField("email address", unique=True)
    role = models.CharField(
        max_length=20, choices=Role.choices, default=Role.LEARNER, db_index=True
    )
    preferred_language = models.CharField(
        max_length=2, choices=Language.choices, default=DEFAULT_LANGUAGE
    )
    track = models.CharField(max_length=20, choices=Track.choices, default=Track.BEGINNER)
    email_verified_at = models.DateTimeField(null=True, blank=True)
    # Proof of consent to the terms and privacy policy, recorded at sign-up.
    # Empty for accounts created by an administrator or the createsuperuser command.
    terms_accepted_at = models.DateTimeField(null=True, blank=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []  # email and password are always asked for

    objects = UserManager()

    class Meta:
        constraints = [
            # Belt and braces: the manager lower-cases emails, and the
            # database itself refuses case-only duplicates.
            models.UniqueConstraint(Lower("email"), name="accounts_user_email_ci_unique"),
        ]

    def __str__(self):
        return self.email

    def save(self, *args, **kwargs):
        if self.email:
            self.email = self.email.strip().lower()
        super().save(*args, **kwargs)

    @property
    def is_instructor(self):
        return self.role in (self.Role.INSTRUCTOR, self.Role.ADMIN)

    @property
    def is_platform_admin(self):
        return self.role == self.Role.ADMIN
