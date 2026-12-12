import pytest
from django.db import IntegrityError

from accounts.models import User

pytestmark = pytest.mark.django_db


class TestUserManager:
    def test_create_user_stores_a_hashed_password(self):
        user = User.objects.create_user(email="asha@example.com", password="s3cret-pass")
        assert user.password != "s3cret-pass"
        assert user.check_password("s3cret-pass")

    def test_create_user_normalises_the_email(self):
        user = User.objects.create_user(email="  Asha@Example.COM ", password="s3cret-pass")
        assert user.email == "asha@example.com"

    def test_create_user_defaults_to_the_user_role(self):
        user = User.objects.create_user(email="asha@example.com", password="s3cret-pass")
        assert user.role == User.Role.USER
        assert user.is_admin is False

    def test_create_user_requires_email(self):
        with pytest.raises(ValueError):
            User.objects.create_user(email="", password="s3cret-pass")

    def test_create_superuser_is_an_admin(self):
        admin = User.objects.create_superuser(email="boss@example.com", password="s3cret-pass")
        assert admin.role == User.Role.ADMIN
        assert admin.is_admin is True
        assert admin.is_staff is True


class TestUser:
    def test_email_is_unique_regardless_of_case(self):
        User.objects.create_user(email="asha@example.com", password="s3cret-pass")
        with pytest.raises(IntegrityError):
            User.objects.create_user(email="ASHA@example.com", password="another-pass")

    def test_records_when_it_was_created(self):
        user = User.objects.create_user(email="asha@example.com", password="s3cret-pass")
        assert user.created_at is not None

    def test_string_is_the_email(self):
        user = User.objects.create_user(email="asha@example.com", password="s3cret-pass")
        assert str(user) == "asha@example.com"

    def test_database_rejects_case_variants_of_an_email(self):
        User.objects.create_user(email="asha@example.com", password="s3cret-pass")
        with pytest.raises(IntegrityError):
            User.objects.bulk_create([User(email="Asha@Example.com", password="x")])
