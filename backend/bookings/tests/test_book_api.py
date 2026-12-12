import threading
from datetime import timedelta

import pytest
from django.db import connection
from django.utils import timezone
from rest_framework.test import APIClient

from accounts.models import User
from bookings.models import Booking
from events.models import Event

pytestmark = pytest.mark.django_db


def book_url(event_id):
    return f"/api/events/{event_id}/book"


class TestBookTickets:
    def test_requires_login(self, api_client, make_event):
        event = make_event()
        assert api_client.post(book_url(event.id), {"tickets": 1}, format="json").status_code == 401

    def test_books_tickets_and_reduces_seats(self, user_client, user, make_event):
        event = make_event(price_cents=49900, seats_available=10)
        response = user_client.post(book_url(event.id), {"tickets": 3}, format="json")
        assert response.status_code == 201
        event.refresh_from_db()
        assert event.seats_available == 7
        booking = Booking.objects.get()
        assert booking.user == user
        assert booking.event == event
        assert booking.tickets == 3
        assert booking.total_price_cents == 149700
        assert booking.status == Booking.Status.CONFIRMED
        assert booking.booked_at is not None

    def test_response_describes_the_booking(self, user_client, make_event):
        event = make_event(price_cents=49900, seats_available=10, name="Jazz")
        body = user_client.post(book_url(event.id), {"tickets": 2}, format="json").json()
        assert body["tickets"] == 2
        assert body["total_price"] == "998.00"
        assert body["status"] == "confirmed"
        assert body["event"]["name"] == "Jazz"
        assert body["event"]["seats_available"] == 8
        assert "booked_at" in body

    def test_total_uses_the_price_at_booking_time(self, user_client, make_event):
        event = make_event(price_cents=10000)
        user_client.post(book_url(event.id), {"tickets": 2}, format="json")
        Event.objects.filter(pk=event.pk).update(price_cents=99999)
        assert Booking.objects.get().total_price_cents == 20000

    def test_can_book_every_remaining_seat(self, user_client, make_event):
        event = make_event(seats_available=4)
        assert user_client.post(book_url(event.id), {"tickets": 4}, format="json").status_code == 201
        event.refresh_from_db()
        assert event.seats_available == 0

    def test_accepts_a_whole_number_sent_as_text(self, user_client, make_event):
        event = make_event()
        assert user_client.post(book_url(event.id), {"tickets": "2"}, format="json").status_code == 201

    @pytest.mark.parametrize(
        "tickets,message",
        [
            (0, "You need to book at least 1 ticket."),
            (-2, "You need to book at least 1 ticket."),
            (2.5, "Tickets must be a whole number."),
            ("abc", "Tickets must be a whole number."),
            ("1.5", "Tickets must be a whole number."),
            (True, "Tickets must be a whole number."),
            (None, "Tickets must be a whole number."),
            (11, "Only 10 seats are available."),
        ],
    )
    def test_rejects_invalid_ticket_counts_without_touching_seats(self, user_client, make_event, tickets, message):
        event = make_event(seats_available=10)
        response = user_client.post(book_url(event.id), {"tickets": tickets}, format="json")
        assert response.status_code == 400
        assert response.json()["detail"] == message
        event.refresh_from_db()
        assert event.seats_available == 10
        assert not Booking.objects.exists()

    def test_requires_the_ticket_count(self, user_client, make_event):
        event = make_event()
        response = user_client.post(book_url(event.id), {}, format="json")
        assert response.status_code == 400
        assert response.json()["detail"] == "Send the number of tickets to book."

    def test_rejects_a_sold_out_event(self, user_client, make_event):
        event = make_event(seats_available=0)
        response = user_client.post(book_url(event.id), {"tickets": 1}, format="json")
        assert response.status_code == 400
        assert response.json()["detail"] == "This event is sold out."

    def test_rejects_an_event_that_has_started(self, user_client, make_event):
        event = make_event(starts_at=timezone.now() - timedelta(minutes=5), seats_available=10)
        response = user_client.post(book_url(event.id), {"tickets": 1}, format="json")
        assert response.status_code == 400
        assert response.json()["detail"] == "This event has already started, so it can't be booked."
        event.refresh_from_db()
        assert event.seats_available == 10

    def test_unknown_event_is_not_found(self, user_client):
        response = user_client.post(book_url(9999), {"tickets": 1}, format="json")
        assert response.status_code == 404


@pytest.mark.django_db(transaction=True)
def test_two_people_cannot_buy_the_last_seat_at_once(make_event):
    event = make_event(seats_available=1)
    buyers = [
        User.objects.create_user(email="one@example.com", password="pass-one-123"),
        User.objects.create_user(email="two@example.com", password="pass-two-123"),
    ]
    results = []
    barrier = threading.Barrier(len(buyers))

    def attempt(buyer):
        client = APIClient()
        client.force_authenticate(user=buyer)
        barrier.wait()
        try:
            results.append(client.post(book_url(event.id), {"tickets": 1}, format="json").status_code)
        finally:
            connection.close()

    threads = [threading.Thread(target=attempt, args=(buyer,)) for buyer in buyers]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()

    assert sorted(results) == [201, 400]
    event.refresh_from_db()
    assert event.seats_available == 0
    assert Booking.objects.count() == 1
