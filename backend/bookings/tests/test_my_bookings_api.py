from datetime import timedelta

import pytest
from django.utils import timezone

from bookings.models import Booking

pytestmark = pytest.mark.django_db

MINE = "/api/bookings/me"


def cancel_url(booking_id):
    return f"/api/bookings/{booking_id}/cancel"


@pytest.fixture
def make_booking(make_event):
    def factory(owner, event=None, tickets=2, **overrides):
        event = event or make_event()
        return Booking.objects.create(
            user=owner, event=event, tickets=tickets, total_price_cents=event.price_cents * tickets, **overrides
        )

    return factory


class TestMyBookings:
    def test_requires_login(self, api_client):
        assert api_client.get(MINE).status_code == 401

    def test_lists_only_my_bookings_newest_first(self, user_client, user, other_user, make_booking):
        older = make_booking(user, booked_at=timezone.now() - timedelta(days=2))
        newer = make_booking(user)
        make_booking(other_user)
        response = user_client.get(MINE)
        assert response.status_code == 200
        assert [item["id"] for item in response.json()] == [newer.id, older.id]

    def test_includes_cancelled_bookings_and_event_details(self, user_client, user, make_booking, make_event):
        make_booking(user, event=make_event(name="Hamlet"), status=Booking.Status.CANCELLED)
        item = user_client.get(MINE).json()[0]
        assert item["status"] == "cancelled"
        assert item["event"]["name"] == "Hamlet"
        assert item["total_price"] == "1000.00"


class TestCancelBooking:
    def test_cancels_and_returns_seats(self, user_client, user, make_event, make_booking):
        event = make_event(seats_available=5)
        booking = make_booking(user, event=event, tickets=3)
        response = user_client.post(cancel_url(booking.id))
        assert response.status_code == 200
        assert response.json()["status"] == "cancelled"
        booking.refresh_from_db()
        event.refresh_from_db()
        assert booking.status == Booking.Status.CANCELLED
        assert booking.cancelled_at is not None
        assert event.seats_available == 8

    def test_cannot_cancel_twice(self, user_client, user, make_event, make_booking):
        event = make_event(seats_available=5)
        booking = make_booking(user, event=event, tickets=3)
        user_client.post(cancel_url(booking.id))
        response = user_client.post(cancel_url(booking.id))
        assert response.status_code == 400
        assert response.json()["detail"] == "This booking is already cancelled."
        event.refresh_from_db()
        assert event.seats_available == 8

    def test_only_the_owner_can_cancel(self, other_client, user, make_event, make_booking):
        event = make_event(seats_available=5)
        booking = make_booking(user, event=event)
        response = other_client.post(cancel_url(booking.id))
        assert response.status_code == 403
        assert response.json()["detail"] == "You can only cancel your own bookings."
        booking.refresh_from_db()
        assert booking.status == Booking.Status.CONFIRMED

    def test_admins_cannot_cancel_other_peoples_bookings(self, admin_client, user, make_booking):
        booking = make_booking(user)
        assert admin_client.post(cancel_url(booking.id)).status_code == 403

    def test_cannot_cancel_after_the_event_starts(self, user_client, user, make_event, make_booking):
        event = make_event(starts_at=timezone.now() - timedelta(minutes=1), seats_available=5)
        booking = make_booking(user, event=event)
        response = user_client.post(cancel_url(booking.id))
        assert response.status_code == 400
        assert response.json()["detail"] == "This event has already started, so the booking can't be cancelled."
        event.refresh_from_db()
        assert event.seats_available == 5

    def test_unknown_booking_is_not_found(self, user_client):
        assert user_client.post(cancel_url(9999)).status_code == 404

    def test_requires_login(self, api_client, user, make_booking):
        booking = make_booking(user)
        assert api_client.post(cancel_url(booking.id)).status_code == 401


def test_booking_then_cancelling_restores_the_original_seats(user_client, make_event):
    event = make_event(seats_available=10)
    booking_id = user_client.post(f"/api/events/{event.id}/book", {"tickets": 4}, format="json").json()["id"]
    user_client.post(cancel_url(booking_id))
    event.refresh_from_db()
    assert event.seats_available == 10
