from datetime import timedelta

import pytest
from django.core.cache import cache
from django.utils import timezone
from rest_framework.test import APIClient

from accounts.models import User


@pytest.fixture(autouse=True)
def fast_password_hashing(settings):
    settings.PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]


@pytest.fixture(autouse=True)
def clear_cache():
    cache.clear()
    yield
    cache.clear()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def user(db):
    return User.objects.create_user(email="asha@example.com", password="tickets-please-1")


@pytest.fixture
def other_user(db):
    return User.objects.create_user(email="ravi@example.com", password="tickets-please-2")


@pytest.fixture
def admin_user(db):
    return User.objects.create_superuser(email="admin@example.com", password="admin-pass-123")


def client_for(person):
    client = APIClient()
    client.force_authenticate(user=person)
    return client


@pytest.fixture
def user_client(user):
    return client_for(user)


@pytest.fixture
def other_client(other_user):
    return client_for(other_user)


@pytest.fixture
def admin_client(admin_user):
    return client_for(admin_user)


@pytest.fixture
def make_event(db):
    from events.models import Event

    counter = {"value": 0}

    def factory(**overrides):
        counter["value"] += 1
        values = {
            "code": f"EVT-{counter['value']:03d}",
            "name": f"Event {counter['value']}",
            "venue": "Town Hall, Ahmedabad",
            "category": "concert",
            "starts_at": timezone.now() + timedelta(days=7),
            "price_cents": 50000,
            "seats_available": 100,
        }
        values.update(overrides)
        return Event.objects.create(**values)

    return factory
