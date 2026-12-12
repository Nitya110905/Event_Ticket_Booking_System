import re

from django.utils import timezone
from rest_framework import serializers

from .fields import RupeesField, WholeNumberField
from .models import Event

CODE_PATTERN = re.compile(r"^[A-Z0-9][A-Z0-9-]{0,31}$")


def same_minute(first, second):
    return first.replace(second=0, microsecond=0) == second.replace(second=0, microsecond=0)


class EventSerializer(serializers.ModelSerializer):
    event_code = serializers.CharField(source="code", max_length=32)
    date_time = serializers.DateTimeField(source="starts_at")
    ticket_price = RupeesField(source="price_cents")
    seats_available = serializers.IntegerField(min_value=0, max_value=1_000_000)
    name = serializers.CharField(max_length=200)
    venue = serializers.CharField(max_length=200)

    class Meta:
        model = Event
        fields = [
            "id",
            "event_code",
            "name",
            "venue",
            "category",
            "date_time",
            "ticket_price",
            "seats_available",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_event_code(self, value):
        code = value.strip().upper()
        if not CODE_PATTERN.match(code):
            raise serializers.ValidationError("Use letters, numbers and dashes only, for example CON-101.")
        taken = Event.objects.filter(code__iexact=code)
        if self.instance is not None:
            taken = taken.exclude(pk=self.instance.pk)
        if taken.exists():
            raise serializers.ValidationError(f"An event with code {code} already exists.")
        return code

    # The admin form only sends minutes, so an unchanged date on a past event shouldn't be rejected.
    def validate_date_time(self, value):
        if self.instance is not None and same_minute(value, self.instance.starts_at):
            return self.instance.starts_at
        if value <= timezone.now():
            raise serializers.ValidationError("The event date must be in the future.")
        return value


MAX_SEATS_PER_ADD = 100_000


class AddSeatsSerializer(serializers.Serializer):
    seats = WholeNumberField(
        label_text="Seats",
        minimum_message="Add at least 1 seat.",
        maximum=MAX_SEATS_PER_ADD,
        maximum_message=f"You can add at most {MAX_SEATS_PER_ADD} seats at a time.",
        error_messages={"required": "Send the number of seats to add."},
    )
