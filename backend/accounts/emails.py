"""
Transactional emails, written in the recipient's preferred language.

NOTE: the Kinyarwanda and French texts are first drafts and must be
reviewed by fluent speakers before launch (see the checklist).
"""

import logging

from django.conf import settings
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail

from .tokens import email_verification_token, encode_uid

logger = logging.getLogger(__name__)

MESSAGES = {
    "verify": {
        "en": (
            "Confirm your email address",
            "Hello {name},\n\nPlease confirm your email address by opening this link:\n{link}\n\n"
            "If you did not create an account, you can ignore this message.",
        ),
        "fr": (
            "Confirmez votre adresse e-mail",
            "Bonjour {name},\n\nVeuillez confirmer votre adresse e-mail en ouvrant ce lien :\n{link}\n\n"
            "Si vous n'avez pas créé de compte, vous pouvez ignorer ce message.",
        ),
        "rw": (
            "Emeza aderesi yawe ya email",
            "Muraho {name},\n\nKanda kuri iyi link kugira ngo wemeze aderesi yawe ya email:\n{link}\n\n"
            "Niba atari wowe wafunguye konti, wirengagize ubu butumwa.",
        ),
    },
    "reset": {
        "en": (
            "Reset your password",
            "Hello {name},\n\nWe received a request to reset the password for your account. "
            "Open this link to choose a new password:\n{link}\n\n"
            "If you did not ask for this, ignore this message. Your password will not change.",
        ),
        "fr": (
            "Réinitialisez votre mot de passe",
            "Bonjour {name},\n\nNous avons reçu une demande de réinitialisation du mot de passe de votre compte. "
            "Ouvrez ce lien pour choisir un nouveau mot de passe :\n{link}\n\n"
            "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message. Votre mot de passe ne changera pas.",
        ),
        "rw": (
            "Hindura ijambo ry'ibanga",
            "Muraho {name},\n\nTwakiriye ubusabe bwo guhindura ijambo ry'ibanga rya konti yawe. "
            "Kanda kuri iyi link uhitemo ijambo ry'ibanga rishya:\n{link}\n\n"
            "Niba atari wowe wabisabye, wirengagize ubu butumwa. Ijambo ry'ibanga ryawe ntirizahinduka.",
        ),
    },
}


def _send(user, kind, link):
    subject, body = MESSAGES[kind].get(user.preferred_language, MESSAGES[kind]["en"])
    name = user.first_name or user.email
    try:
        send_mail(subject, body.format(name=name, link=link), settings.DEFAULT_FROM_EMAIL, [user.email])
    except Exception:  # an email outage must not break registration or reset
        logger.exception("Could not send %s email to user %s", kind, user.pk)


def send_verification_email(user):
    token = email_verification_token.make_token(user)
    _send(user, "verify", f"{settings.FRONTEND_URL}/verify-email/{encode_uid(user)}/{token}")


def send_password_reset_email(user):
    token = default_token_generator.make_token(user)
    _send(user, "reset", f"{settings.FRONTEND_URL}/reset-password/{encode_uid(user)}/{token}")
