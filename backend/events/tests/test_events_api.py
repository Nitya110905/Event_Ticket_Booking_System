from datetime import timedelta

import pytest
from django.utils import timezone

from events.models import Event

pytestmark = pytest.mark.django_db

EVENTS = "/api/events"


def detail(event_id):
    return f"{EVENTS}/{event_id}"


def payload(**overrides):
    data = {
        "event_code": "con-201",
        "name": "Indie Night",
        "venue": "Blue Frog, Mumbai",
        "category": "concert",
        "date_time": (timezone.now() + timedelta(days=10)).isoformat(),
        "ticket_price": "799.50",
        "seats_available": 120,
    }
    data.update(overrides)
    return data


class TestListEvents:
    def test_requires_login(self, api_client):
        assert api_client.get(EVENTS).status_code == 401

    def test_lists_only_upcoming_events_soonest_first(self, user_client, make_event):
        later = make_event(name="Later", starts_at=timezone.now() + timedelta(days=5))
        sooner = make_event(name="Sooner", starts_at=timezone.now() + timedelta(days=1))
        make_event(name="Over", starts_at=timezone.now() - timedelta(hours=1))
        response = user_client.get(EVENTS)
        assert response.status_code == 200
        assert [item["name"] for item in response.json()] == [sooner.name, later.name]

    def test_uses_the_field_names_the_app_expects(self, user_client, make_event):
        event = make_event(code="TH-9", price_cents=149950, seats_available=42, category="theatre")
        item = user_client.get(EVENTS).json()[0]
        assert item["id"] == event.id
        assert item["event_code"] == "TH-9"
        assert item["ticket_price"] == "1499.50"
        assert item["seats_available"] == 42
        assert item["category"] == "theatre"
        assert "date_time" in item

    def test_admins_can_include_past_events(self, admin_client, user_client, make_event):
        make_event(starts_at=timezone.now() - timedelta(days=1))
        make_event()
        assert len(admin_client.get(EVENTS, {"include_past": "true"}).json()) == 2
        assert len(user_client.get(EVENTS, {"include_past": "true"}).json()) == 1


class TestCreateEvent:
    def test_admin_can_create_an_event(self, admin_client):
        response = admin_client.post(EVENTS, payload(), format="json")
        assert response.status_code == 201
        event = Event.objects.get()
        assert event.code == "CON-201"
        assert event.price_cents == 79950
        assert response.json()["event_code"] == "CON-201"

    def test_regular_users_cannot_create_events(self, user_client):
        response = user_client.post(EVENTS, payload(), format="json")
        assert response.status_code == 403
        assert not Event.objects.exists()

    def test_rejects_a_duplicate_event_code(self, admin_client, make_event):
        make_event(code="CON-201")
        response = admin_client.post(EVENTS, payload(event_code="Con-201"), format="json")
        assert response.status_code == 400
        assert response.json()["detail"] == "An event with code CON-201 already exists."
        assert Event.objects.count() == 1

    def test_rejects_an_event_in_the_past(self, admin_client):
        response = admin_client.post(
            EVENTS, payload(date_time=(timezone.now() - timedelta(hours=1)).isoformat()), format="json"
        )
        assert response.status_code == 400
        assert response.json()["detail"] == "The event date must be in the future."

    @pytest.mark.parametrize(
        "field,value",
        [
            ("ticket_price", "-1"),
            ("ticket_price", "abc"),
            ("seats_available", -5),
            ("seats_available", 2.5),
            ("category", "circus"),
            ("event_code", "bad code!"),
            ("name", "   "),
            ("venue", ""),
        ],
    )
    def test_rejects_invalid_fields(self, admin_client, field, value):
        response = admin_client.post(EVENTS, payload(**{field: value}), format="json")
        assert response.status_code == 400
        assert field in response.json()["errors"]

    def test_requires_every_field(self, admin_client):
        response = admin_client.post(EVENTS, {}, format="json")
        assert response.status_code == 400
        assert set(response.json()["errors"]) == {
            "event_code",
            "name",
            "venue",
            "category",
            "date_time",
            "ticket_price",
            "seats_available",
        }


class TestUpdateEvent:
    def test_admin_can_update_an_event(self, admin_client, make_event):
        event = make_event(code="SP-1")
        response = admin_client.put(detail(event.id), payload(event_code="SP-1", name="Final"), format="json")
        assert response.status_code == 200
        event.refresh_from_db()
        assert event.name == "Final"
        assert event.price_cents == 79950

    def test_keeping_the_same_code_is_fine(self, admin_client, make_event):
        event = make_event(code="SP-1")
        response = admin_client.put(detail(event.id), payload(event_code="sp-1"), format="json")
        assert response.status_code == 200

    def test_rejects_a_code_used_by_another_event(self, admin_client, make_event):
        make_event(code="SP-1")
        other = make_event(code="SP-2")
        response = admin_client.put(detail(other.id), payload(event_code="SP-1"), format="json")
        assert response.status_code == 400
        assert response.json()["detail"] == "An event with code SP-1 already exists."
        other.refresh_from_db()
        assert other.code == "SP-2"

    def test_supports_partial_updates(self, admin_client, make_event):
        event = make_event(name="Old")
        response = admin_client.patch(detail(event.id), {"name": "New"}, format="json")
        assert response.status_code == 200
        event.refresh_from_db()
        assert event.name == "New"

    def test_past_event_can_be_edited_when_the_date_is_unchanged(self, admin_client, make_event):
        starts_at = (timezone.now() - timedelta(days=2)).replace(second=37, microsecond=123456)
        event = make_event(code="OLD-1", starts_at=starts_at)
        same_minute = starts_at.replace(second=0, microsecond=0).isoformat()
        response = admin_client.put(
            detail(event.id), payload(event_code="OLD-1", name="Renamed", date_time=same_minute), format="json"
        )
        assert response.status_code == 200
        event.refresh_from_db()
        assert event.name == "Renamed"
        assert event.starts_at == starts_at

    def test_moving_an_event_into_the_past_is_rejected(self, admin_client, make_event):
        event = make_event(code="NEW-1")
        past = (timezone.now() - timedelta(days=1)).isoformat()
        response = admin_client.put(detail(event.id), payload(event_code="NEW-1", date_time=past), format="json")
        assert response.status_code == 400
        assert response.json()["detail"] == "The event date must be in the future."

    def test_regular_users_cannot_update(self, user_client, make_event):
        event = make_event(name="Old")
        assert user_client.put(detail(event.id), payload(), format="json").status_code == 403

    def test_unknown_event_is_not_found(self, admin_client):
        response = admin_client.put(detail(9999), payload(), format="json")
        assert response.status_code == 404


class TestDeleteEvent:
    def test_admin_can_delete(self, admin_client, make_event):
        event = make_event()
        assert admin_client.delete(detail(event.id)).status_code == 204
        assert not Event.objects.exists()

    def test_regular_users_cannot_delete(self, user_client, make_event):
        event = make_event()
        assert user_client.delete(detail(event.id)).status_code == 403
        assert Event.objects.exists()


class TestRetrieveEvent:
    def test_any_logged_in_user_can_view_an_event(self, user_client, make_event):
        event = make_event(name="Hamlet")
        response = user_client.get(detail(event.id))
        assert response.status_code == 200
        assert response.json()["name"] == "Hamlet"
