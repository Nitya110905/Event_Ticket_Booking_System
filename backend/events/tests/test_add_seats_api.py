import pytest

pytestmark = pytest.mark.django_db


def add_seats_url(event_id):
    return f"/api/events/{event_id}/add-seats"


class TestAddSeats:
    def test_admin_can_add_seats(self, admin_client, make_event):
        event = make_event(seats_available=10)
        response = admin_client.post(add_seats_url(event.id), {"seats": 50}, format="json")
        assert response.status_code == 200
        assert response.json()["seats_available"] == 60
        event.refresh_from_db()
        assert event.seats_available == 60

    def test_reopens_a_sold_out_event(self, admin_client, make_event):
        event = make_event(seats_available=0)
        admin_client.post(add_seats_url(event.id), {"seats": 5}, format="json")
        event.refresh_from_db()
        assert event.seats_available == 5

    def test_regular_users_cannot_add_seats(self, user_client, make_event):
        event = make_event(seats_available=10)
        response = user_client.post(add_seats_url(event.id), {"seats": 50}, format="json")
        assert response.status_code == 403
        event.refresh_from_db()
        assert event.seats_available == 10

    def test_requires_login(self, api_client, make_event):
        event = make_event()
        assert api_client.post(add_seats_url(event.id), {"seats": 5}, format="json").status_code == 401

    @pytest.mark.parametrize(
        "seats,message",
        [
            (0, "Add at least 1 seat."),
            (-3, "Add at least 1 seat."),
            (1.5, "Seats must be a whole number."),
            ("lots", "Seats must be a whole number."),
            (2_000_000, "You can add at most 100000 seats at a time."),
        ],
    )
    def test_rejects_invalid_seat_counts(self, admin_client, make_event, seats, message):
        event = make_event(seats_available=10)
        response = admin_client.post(add_seats_url(event.id), {"seats": seats}, format="json")
        assert response.status_code == 400
        assert response.json()["detail"] == message
        event.refresh_from_db()
        assert event.seats_available == 10

    def test_requires_the_seat_count(self, admin_client, make_event):
        event = make_event()
        response = admin_client.post(add_seats_url(event.id), {}, format="json")
        assert response.status_code == 400
        assert response.json()["detail"] == "Send the number of seats to add."

    def test_unknown_event_is_not_found(self, admin_client):
        assert admin_client.post(add_seats_url(9999), {"seats": 5}, format="json").status_code == 404
