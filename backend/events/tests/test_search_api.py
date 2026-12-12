from datetime import datetime, timedelta

import pytest
from django.utils import timezone

pytestmark = pytest.mark.django_db

SEARCH = "/api/events/search"


def on_day(days_from_now, hour=19):
    day = timezone.localdate() + timedelta(days=days_from_now)
    return timezone.make_aware(datetime(day.year, day.month, day.day, hour, 0))


@pytest.fixture
def catalogue(make_event):
    return {
        "jazz": make_event(name="Jazz Evening", venue="Blue Frog, Mumbai", category="concert", starts_at=on_day(3), price_cents=80000),
        "pycon": make_event(name="PyCon India", venue="BIEC, Bengaluru", category="conference", starts_at=on_day(10), price_cents=250000),
        "derby": make_event(name="City Derby", venue="Narendra Modi Stadium", category="sports", starts_at=on_day(5), price_cents=60000),
        "hamlet": make_event(name="Hamlet", venue="Prithvi Theatre, Mumbai", category="theatre", starts_at=on_day(20), price_cents=45000),
        "old": make_event(name="Old Jazz", venue="Blue Frog, Mumbai", category="concert", starts_at=on_day(-2), price_cents=30000),
    }


def names(response):
    return [item["name"] for item in response.json()]


class TestSearch:
    def test_requires_login(self, api_client):
        assert api_client.get(SEARCH).status_code == 401

    def test_without_filters_returns_all_upcoming_events(self, user_client, catalogue):
        response = user_client.get(SEARCH)
        assert response.status_code == 200
        assert names(response) == ["Jazz Evening", "City Derby", "PyCon India", "Hamlet"]

    def test_matches_part_of_the_name_ignoring_case(self, user_client, catalogue):
        assert names(user_client.get(SEARCH, {"name": "jAzZ"})) == ["Jazz Evening"]

    def test_filters_by_venue(self, user_client, catalogue):
        assert names(user_client.get(SEARCH, {"venue": "mumbai"})) == ["Jazz Evening", "Hamlet"]

    def test_filters_by_category(self, user_client, catalogue):
        assert names(user_client.get(SEARCH, {"category": "sports"})) == ["City Derby"]

    def test_filters_by_date_range_including_both_ends(self, user_client, catalogue):
        response = user_client.get(
            SEARCH, {"date_from": on_day(5).date().isoformat(), "date_to": on_day(10).date().isoformat()}
        )
        assert names(response) == ["City Derby", "PyCon India"]

    def test_filters_by_price_range_in_rupees(self, user_client, catalogue):
        assert names(user_client.get(SEARCH, {"min_price": "500", "max_price": "800"})) == ["Jazz Evening", "City Derby"]

    def test_combines_filters(self, user_client, catalogue):
        assert names(user_client.get(SEARCH, {"venue": "mumbai", "max_price": "500"})) == ["Hamlet"]

    def test_ignores_blank_filters(self, user_client, catalogue):
        assert len(user_client.get(SEARCH, {"name": "", "category": ""}).json()) == 4

    def test_returns_an_empty_list_when_nothing_matches(self, user_client, catalogue):
        response = user_client.get(SEARCH, {"name": "opera"})
        assert response.status_code == 200
        assert response.json() == []

    @pytest.mark.parametrize(
        "params,message",
        [
            ({"category": "circus"}, "Category must be one of concert, conference, sports, theatre."),
            ({"date_from": "12-31-2026"}, "Dates must look like YYYY-MM-DD."),
            ({"min_price": "cheap"}, "Prices must be numbers of 0 or more."),
            ({"max_price": "-4"}, "Prices must be numbers of 0 or more."),
            ({"min_price": "900", "max_price": "100"}, "The minimum price can't be higher than the maximum."),
            ({"date_from": "2030-05-10", "date_to": "2030-05-01"}, "The start date can't be after the end date."),
        ],
    )
    def test_rejects_bad_filters_with_a_clear_message(self, user_client, catalogue, params, message):
        response = user_client.get(SEARCH, params)
        assert response.status_code == 400
        assert response.json()["detail"] == message
