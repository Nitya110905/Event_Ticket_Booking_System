from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError

from events.models import Event

from .models import Booking


def refuse(message):
    raise ValidationError({"detail": message})


@transaction.atomic
def book_tickets(user, event_id, tickets):
    # Lock the event row so two people booking at once can't both take the last seats.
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
    # Price is copied onto the booking so later price changes don't alter what was paid.
    return Booking.objects.create(
        user=user,
        event=event,
        tickets=tickets,
        total_price_cents=event.price_cents * tickets,
    )


@transaction.atomic
def cancel_booking(user, booking_id):
    booking = Booking.objects.select_for_update().filter(pk=booking_id).first()
    if booking is None:
        raise NotFound("This booking does not exist.")
    if booking.user_id != user.pk:
        raise PermissionDenied("You can only cancel your own bookings.")
    if booking.is_cancelled:
        refuse("This booking is already cancelled.")

    # Seats only go back to the event while it hasn't started yet.

    event = Event.objects.select_for_update().get(pk=booking.event_id)
    if event.has_started():
        refuse("This event has already started, so the booking can't be cancelled.")

    event.seats_available += booking.tickets
    event.save(update_fields=["seats_available", "updated_at"])
    booking.status = Booking.Status.CANCELLED
    booking.cancelled_at = timezone.now()
    booking.save(update_fields=["status", "cancelled_at"])
    booking.event = event
    return booking
