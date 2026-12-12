import re

from rest_framework import serializers

from events.fields import RupeesField
from events.serializers import EventSerializer

from .models import Booking

WHOLE_NUMBER = re.compile(r"^\s*-?\d+\s*$")


class WholeNumberField(serializers.Field):
    default_error_messages = {
        "invalid": "{label} must be a whole number.",
        "min": "{minimum_message}",
        "max": "{maximum_message}",
    }

    def __init__(self, label_text, minimum_message, maximum=None, maximum_message="", **kwargs):
        self.label_text = label_text
        self.minimum_message = minimum_message
        self.maximum = maximum
        self.maximum_message = maximum_message
        kwargs.setdefault("error_messages", {})
        kwargs["error_messages"].setdefault("null", f"{label_text} must be a whole number.")
        super().__init__(**kwargs)

    def to_internal_value(self, data):
        if isinstance(data, bool):
            self.fail("invalid", label=self.label_text)
        if isinstance(data, int):
            value = data
        elif isinstance(data, str) and WHOLE_NUMBER.match(data):
            value = int(data)
        else:
            self.fail("invalid", label=self.label_text)
        if value < 1:
            self.fail("min", minimum_message=self.minimum_message)
        if self.maximum is not None and value > self.maximum:
            self.fail("max", maximum_message=self.maximum_message)
        return value

    def to_representation(self, value):
        return value


class BookTicketsSerializer(serializers.Serializer):
    tickets = WholeNumberField(
        label_text="Tickets",
        minimum_message="You need to book at least 1 ticket.",
        error_messages={"required": "Send the number of tickets to book."},
    )


class BookingSerializer(serializers.ModelSerializer):
    event = EventSerializer(read_only=True)
    total_price = RupeesField(source="total_price_cents", read_only=True)

    class Meta:
        model = Booking
        fields = ["id", "event", "tickets", "total_price", "status", "booked_at", "cancelled_at"]
        read_only_fields = fields
