from datetime import date
from decimal import Decimal, InvalidOperation

from rest_framework.exceptions import ValidationError

from .models import Event


def _clean(params, key):
    return (params.get(key) or "").strip()


def _parse_date(value):
    try:
        return date.fromisoformat(value)
    except ValueError:
        raise ValidationError({"detail": "Dates must look like YYYY-MM-DD."})


def _parse_price(value):
    try:
        price = Decimal(value)
    except InvalidOperation:
        price = None
    if price is None or not price.is_finite() or price < 0:
        raise ValidationError({"detail": "Prices must be numbers of 0 or more."})
    return int(price * 100)


def search_events(params, queryset=None):
    events = queryset if queryset is not None else Event.objects.upcoming()

    name = _clean(params, "name")
    if name:
        events = events.filter(name__icontains=name)

    venue = _clean(params, "venue")
    if venue:
        events = events.filter(venue__icontains=venue)

    category = _clean(params, "category").lower()
    if category:
        if category not in Event.Category.values:
            choices = ", ".join(Event.Category.values)
            raise ValidationError({"detail": f"Category must be one of {choices}."})
        events = events.filter(category=category)

    date_from = _clean(params, "date_from")
    date_to = _clean(params, "date_to")
    start = _parse_date(date_from) if date_from else None
    end = _parse_date(date_to) if date_to else None
    if start and end and start > end:
        raise ValidationError({"detail": "The start date can't be after the end date."})
    if start:
        events = events.filter(starts_at__date__gte=start)
    if end:
        events = events.filter(starts_at__date__lte=end)

    min_price = _clean(params, "min_price")
    max_price = _clean(params, "max_price")
    low = _parse_price(min_price) if min_price else None
    high = _parse_price(max_price) if max_price else None
    if low is not None and high is not None and low > high:
        raise ValidationError({"detail": "The minimum price can't be higher than the maximum."})
    if low is not None:
        events = events.filter(price_cents__gte=low)
    if high is not None:
        events = events.filter(price_cents__lte=high)

    return events
