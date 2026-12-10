from django.contrib.auth import password_validation
from django.utils import timezone
from rest_framework import serializers

from subscriptions.services import active_subscription, has_premium_access

from .models import User


class UserSerializer(serializers.ModelSerializer):
    """The signed-in user's own account, as returned by /api/auth/me/."""

    email_verified = serializers.SerializerMethodField()
    is_premium = serializers.SerializerMethodField()
    premium_until = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id", "email", "first_name", "last_name", "role", "track",
            "preferred_language", "email_verified", "is_premium", "premium_until", "date_joined",
        )
        read_only_fields = ("id", "email", "role", "date_joined")

    def get_email_verified(self, user):
        return user.email_verified_at is not None

    def get_is_premium(self, user):
        return has_premium_access(user)

    def get_premium_until(self, user):
        subscription = active_subscription(user)
        return subscription.ends_at if subscription else None


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    track = serializers.ChoiceField(choices=User.Track.choices, default=User.Track.BEGINNER)
    preferred_language = serializers.ChoiceField(
        choices=User._meta.get_field("preferred_language").choices, default="rw"
    )
    accept_terms = serializers.BooleanField(write_only=True)

    def validate_accept_terms(self, value):
        if value is not True:
            raise serializers.ValidationError("You must accept the terms of use and privacy policy.")
        return value

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate(self, attrs):
        candidate = User(email=attrs["email"], first_name=attrs["first_name"],
                         last_name=attrs.get("last_name", ""))
        try:
            password_validation.validate_password(attrs["password"], candidate)
        except Exception as error:  # django ValidationError -> DRF error on the field
            raise serializers.ValidationError({"password": list(error.messages)})
        return attrs

    def create(self, validated_data):
        validated_data.pop("accept_terms")
        return User.objects.create_user(**validated_data, terms_accepted_at=timezone.now())


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)


class PasswordChangeSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True, trim_whitespace=False)
    new_password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate_current_password(self, value):
        if not self.context["request"].user.check_password(value):
            raise serializers.ValidationError("Your current password is not correct.")
        return value

    def validate_new_password(self, value):
        try:
            password_validation.validate_password(value, self.context["request"].user)
        except Exception as error:
            raise serializers.ValidationError(list(error.messages))
        return value


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class TokenSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()


class PasswordResetConfirmSerializer(TokenSerializer):
    new_password = serializers.CharField(write_only=True, trim_whitespace=False)
