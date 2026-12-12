from datetime import timedelta
from decimal import Decimal

import pytest
from django.db import IntegrityError, transaction
from django.utils import timezone

from events.models import Event

pytestmark = pytest.mark.django_db


def test_event_codes_are_unique(make_event):
    make_event(code="CON-101")
    with pytest.raises(IntegrityError):
        make_event(code="CON-101")


def test_event_codes_are_stored_upper_case(make_event):
    event = make_event(code="  con-7 ")
    assert event.code == "CON-7"


def test_codes_differing_only_by_case_clash(make_event):
    make_event(code="CON-101")
    with pytest.raises(IntegrityError):
        make_event(code="con-101")


@pytest.mark.parametrize("field", ["seats_available", "price_cents"])
def test_negative_numbers_are_rejected_by_the_database(make_event, field):
    with pytest.raises(IntegrityError), transaction.atomic():
        make_event(**{field: -1})


def test_ticket_price_is_shown_in_rupees(make_event):
    assert make_event(price_cents=149950).ticket_price == Decimal("1499.50")


def test_knows_when_it_has_started(make_event):
    now = timezone.now()
    assert make_event(starts_at=now - timedelta(minutes=1)).has_started(now) is True
    assert make_event(starts_at=now + timedelta(minutes=1)).has_started(now) is False


def test_upcoming_only_returns_future_events(make_event):
    past = make_event(starts_at=timezone.now() - timedelta(days=1))
    future = make_event(starts_at=timezone.now() + timedelta(days=1))
    assert list(Event.objects.upcoming()) == [future]
    assert past not in Event.objects.upcoming()


def test_events_are_ordered_by_start_time(make_event):
    later = make_event(starts_at=timezone.now() + timedelta(days=9))
    sooner = make_event(starts_at=timezone.now() + timedelta(days=2))
    assert list(Event.objects.all()) == [sooner, later]


def test_records_created_and_updated_times(make_event):
    event = make_event()
    first_update = timezone.now() - timedelta(days=1)
    Event.objects.filter(pk=event.pk).update(updated_at=first_update)
    event.refresh_from_db()
    event.name = "Renamed"
    event.save()
    assert event.created_at is not None
    assert event.updated_at > first_update


def test_string_includes_code_and_name(make_event):
    assert str(make_event(code="TH-1", name="Hamlet")) == "TH-1 Hamlet"
