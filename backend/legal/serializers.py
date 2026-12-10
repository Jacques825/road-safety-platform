from rest_framework import serializers

from .models import LegalReference, LegalSource


class LegalCitationSerializer(serializers.ModelSerializer):
    """How a legal reference is shown to learners under a lesson or sign."""

    source_title = serializers.CharField(source="source.title")
    source_reference_number = serializers.CharField(source="source.reference_number")
    source_published_on = serializers.DateField(source="source.published_on")
    source_url = serializers.URLField(source="source.url")
    source_status = serializers.CharField(source="source.status")
    is_verified = serializers.BooleanField()

    class Meta:
        model = LegalReference
        fields = ("id", "provision", "source_title", "source_reference_number", "source_published_on",
                  "source_url", "source_status", "verified_on", "is_verified")


# ---- Management ----

class LegalSourceManageSerializer(serializers.ModelSerializer):
    reference_count = serializers.IntegerField(source="references.count", read_only=True)

    class Meta:
        model = LegalSource
        fields = ("id", "title", "reference_number", "publisher", "gazette_reference", "published_on", "url",
                  "status", "last_checked_on", "notes", "reference_count", "created_at", "updated_at")


class LegalReferenceManageSerializer(serializers.ModelSerializer):
    source_label = serializers.CharField(source="source.__str__", read_only=True)
    verified_by_email = serializers.EmailField(source="verified_by.email", read_only=True, default=None)
    is_verified = serializers.BooleanField(read_only=True)

    class Meta:
        model = LegalReference
        fields = ("id", "source", "source_label", "provision", "summary", "verified_on", "verified_by_email",
                  "is_verified", "created_at", "updated_at")

    def _stamp_verifier(self, validated_data, instance=None):
        newly_verified = validated_data.get("verified_on") and (
            instance is None or instance.verified_on != validated_data["verified_on"]
        )
        if newly_verified:
            validated_data["verified_by"] = self.context["request"].user
        return validated_data

    def create(self, validated_data):
        return super().create(self._stamp_verifier(validated_data))

    def update(self, instance, validated_data):
        return super().update(instance, self._stamp_verifier(validated_data, instance))
