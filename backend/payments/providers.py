"""
Payment provider integration point.

No provider is connected yet. When one is chosen (Mobile Money operator or
an aggregator; see documentation/02-architecture.md §10), implement a
subclass of PaymentProvider, test it against the provider's sandbox, and
set PAYMENT_PROVIDER in the environment. Until then, checkout answers
"not available yet" and administrators can record payments received by
other means (e.g. a bank transfer) through the management area.
"""

from django.conf import settings


class PaymentProvider:
    code = ""

    def initiate(self, payment, *, phone_number):
        """Ask the provider to collect `payment.amount_rwf`. Return provider reference."""
        raise NotImplementedError

    def verify_webhook(self, request):
        """Check the callback's signature and return (provider_reference, status, payload)."""
        raise NotImplementedError


PROVIDERS = {}  # e.g. {"mtn_momo": MtnMomoProvider} once implemented and tested


def get_provider():
    provider_class = PROVIDERS.get(getattr(settings, "PAYMENT_PROVIDER", ""))
    return provider_class() if provider_class else None


def mask_phone(phone):
    digits = "".join(ch for ch in phone or "" if ch.isdigit())
    if len(digits) < 6:
        return ""
    return f"{digits[:3]}{'*' * (len(digits) - 6)}{digits[-3:]}"
