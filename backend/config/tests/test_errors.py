import pytest
from rest_framework.exceptions import ValidationError

from config.exceptions import api_exception_handler, first_message


def test_first_message_digs_through_nested_errors():
    assert first_message({"event": {"tickets": ["Too many"]}}) == "Too many"
    assert first_message([]) is None
    assert first_message(None) is None


def test_field_errors_get_a_readable_detail():
    response = api_exception_handler(ValidationError({"name": ["This field may not be blank."]}), {})
    assert response.data == {"detail": "This field may not be blank.", "errors": {"name": ["This field may not be blank."]}}


def test_non_api_errors_are_left_alone():
    assert api_exception_handler(RuntimeError("boom"), {}) is None


@pytest.mark.django_db
def test_unknown_urls_return_json(user_client):
    response = user_client.get("/api/nothing-here")
    assert response.status_code == 404
    assert response.json() == {"detail": "Not found."}


@pytest.mark.django_db
def test_wrong_method_returns_json(user_client):
    response = user_client.delete("/api/bookings/me")
    assert response.status_code == 405
    assert "not allowed" in response.json()["detail"]
