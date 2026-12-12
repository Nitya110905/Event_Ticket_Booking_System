import pytest
from rest_framework_simplejwt.tokens import AccessToken

from accounts.models import User

pytestmark = pytest.mark.django_db

REGISTER = "/api/auth/register"
LOGIN = "/api/auth/login"
ME = "/api/auth/me"


class TestRegister:
    def test_creates_a_user_and_returns_tokens(self, api_client):
        response = api_client.post(REGISTER, {"email": "Neha@Example.com", "password": "front-row-seat"}, format="json")
        assert response.status_code == 201
        body = response.json()
        assert body["user"] == {"id": body["user"]["id"], "email": "neha@example.com", "role": "user", "is_admin": False}
        assert AccessToken(body["access"])["user_id"] == str(body["user"]["id"])
        assert body["refresh"]
        assert User.objects.get(email="neha@example.com").check_password("front-row-seat")

    def test_never_lets_someone_register_as_admin(self, api_client):
        response = api_client.post(
            REGISTER, {"email": "sneaky@example.com", "password": "front-row-seat", "role": "admin"}, format="json"
        )
        assert response.status_code == 201
        assert User.objects.get(email="sneaky@example.com").role == "user"

    def test_rejects_a_duplicate_email(self, api_client, user):
        response = api_client.post(REGISTER, {"email": "ASHA@example.com", "password": "front-row-seat"}, format="json")
        assert response.status_code == 400
        assert response.json()["detail"] == "An account with this email already exists."

    def test_rejects_an_invalid_email(self, api_client):
        response = api_client.post(REGISTER, {"email": "not-an-email", "password": "front-row-seat"}, format="json")
        assert response.status_code == 400
        assert "email" in response.json()["errors"]

    def test_rejects_a_weak_password(self, api_client):
        response = api_client.post(REGISTER, {"email": "neha@example.com", "password": "short"}, format="json")
        assert response.status_code == 400
        assert "at least 8 characters" in response.json()["detail"]
        assert not User.objects.filter(email="neha@example.com").exists()

    def test_requires_both_fields(self, api_client):
        response = api_client.post(REGISTER, {}, format="json")
        assert response.status_code == 400
        assert set(response.json()["errors"]) == {"email", "password"}


class TestLogin:
    def test_returns_tokens_for_valid_credentials(self, api_client, user):
        response = api_client.post(LOGIN, {"email": "Asha@example.com", "password": "tickets-please-1"}, format="json")
        assert response.status_code == 200
        body = response.json()
        assert body["user"]["email"] == "asha@example.com"
        assert AccessToken(body["access"])["user_id"] == str(user.id)

    def test_reports_admins(self, api_client, admin_user):
        response = api_client.post(LOGIN, {"email": "admin@example.com", "password": "admin-pass-123"}, format="json")
        assert response.json()["user"]["is_admin"] is True

    def test_rejects_a_wrong_password(self, api_client, user):
        response = api_client.post(LOGIN, {"email": "asha@example.com", "password": "nope-nope-nope"}, format="json")
        assert response.status_code == 401
        assert response.json() == {"detail": "Invalid email or password."}

    def test_rejects_an_unknown_email(self, api_client):
        response = api_client.post(LOGIN, {"email": "ghost@example.com", "password": "whatever-123"}, format="json")
        assert response.status_code == 401

    def test_rejects_inactive_users(self, api_client, user):
        user.is_active = False
        user.save()
        response = api_client.post(LOGIN, {"email": "asha@example.com", "password": "tickets-please-1"}, format="json")
        assert response.status_code == 401

    def test_slows_down_repeated_attempts(self, api_client, settings):
        for _ in range(20):
            api_client.post(LOGIN, {"email": "ghost@example.com", "password": "whatever-123"}, format="json")
        response = api_client.post(LOGIN, {"email": "ghost@example.com", "password": "whatever-123"}, format="json")
        assert response.status_code == 429


class TestMe:
    def test_returns_the_logged_in_user(self, api_client, user):
        token = api_client.post(LOGIN, {"email": "asha@example.com", "password": "tickets-please-1"}, format="json").json()["access"]
        api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        response = api_client.get(ME)
        assert response.status_code == 200
        assert response.json()["email"] == "asha@example.com"

    def test_requires_a_token(self, api_client):
        assert api_client.get(ME).status_code == 401

    def test_rejects_a_bad_token(self, api_client):
        api_client.credentials(HTTP_AUTHORIZATION="Bearer not-a-real-token")
        assert api_client.get(ME).status_code == 401
