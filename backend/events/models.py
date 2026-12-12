from decimal import Decimal

from django.db import models
from django.db.models.functions import Upper
from django.utils import timezone


class EventQuerySet(models.QuerySet):
    def upcoming(self, now=None):
        return self.filter(starts_at__gt=now or timezone.now())


class Event(models.Model):
    class Category(models.TextChoices):
        CONCERT = "concert", "Concert"
        CONFERENCE = "conference", "Conference"
        SPORTS = "sports", "Sports"
        THEATRE = "theatre", "Theatre"

    code = models.CharField(max_length=32, unique=True)
    name = models.CharField(max_length=200)
    venue = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=Category.choices)
    starts_at = models.DateTimeField(db_index=True)
    price_cents = models.PositiveIntegerField()
    seats_available = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = EventQuerySet.as_manager()

    class Meta:
        db_table = "events"
        ordering = ["starts_at", "id"]
        constraints = [models.UniqueConstraint(Upper("code"), name="events_code_ci_unique")]

    def __str__(self):
        return f"{self.code} {self.name}"

    def save(self, *args, **kwargs):
        self.code = (self.code or "").strip().upper()
        super().save(*args, **kwargs)

    @property
    def ticket_price(self):
        return (Decimal(self.price_cents) / 100).quantize(Decimal("0.01"))

    def has_started(self, now=None):
        return self.starts_at <= (now or timezone.now())
