from django.db import transaction
from rest_framework.exceptions import NotFound, ValidationError

from events.models import Event

from .models import Booking


def refuse(message):
    raise ValidationError({"detail": message})


@transaction.atomic
def book_tickets(user, event_id, tickets):
    event = Event.objects.select_for_update().filter(pk=event_id).first()
    if event is None:
        raise NotFound("This event does not exist.")
    if event.has_started():
        refuse("This event has already started, so it can't be booked.")
    if event.seats_available == 0:
        refuse("This event is sold out.")
    if tickets > event.seats_available:
        refuse(f"Only {event.seats_available} seats are available.")

    event.seats_available -= tickets
    event.save(update_fields=["seats_available", "updated_at"])
    return Booking.objects.create(
        user=user,
        event=event,
        tickets=tickets,
        total_price_cents=event.price_cents * tickets,
    )
