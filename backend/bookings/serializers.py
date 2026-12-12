from rest_framework import serializers

from events.fields import RupeesField, WholeNumberField
from events.serializers import EventSerializer

from .models import Booking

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
