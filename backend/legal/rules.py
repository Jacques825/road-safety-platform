"""The publishing rule that keeps unverified law away from learners."""

from core.models import ContentKind


def legal_basis_problem(content_kind, legal_references):
    """
    Return an error message if content claiming to state the law has no
    verified legal basis, otherwise None.

    `legal_references` is an iterable of LegalReference objects.
    """
    if content_kind != ContentKind.LEGAL_REQUIREMENT:
        return None
    if any(reference.is_verified for reference in legal_references):
        return None
    return (
        "Content marked as a legal requirement can only be published with at least one "
        "verified reference to a law that is in force."
    )
