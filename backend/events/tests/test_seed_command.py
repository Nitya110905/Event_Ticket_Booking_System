import pytest
from django.core.management import call_command

from events.models import Event

pytestmark = pytest.mark.django_db


def test_seed_creates_upcoming_sample_events():
    call_command("seed_events")
    assert Event.objects.count() >= 8
    assert Event.objects.upcoming().count() == Event.objects.count()
    assert set(Event.objects.values_list("category", flat=True)) == set(Event.Category.values)


def test_seed_can_run_twice_without_duplicates():
    call_command("seed_events")
    first = Event.objects.count()
    call_command("seed_events")
    assert Event.objects.count() == first
