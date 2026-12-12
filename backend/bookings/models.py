from decimal import Decimal

from django.conf import settings
from django.db import models
from django.utils import timezone

from events.models import Event


class Booking(models.Model):
    class Status(models.TextChoices):
        CONFIRMED = "confirmed", "Confirmed"
        CANCELLED = "cancelled", "Cancelled"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookings")
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name="bookings")
    tickets = models.PositiveIntegerField()
    total_price_cents = models.PositiveIntegerField()
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.CONFIRMED)
    booked_at = models.DateTimeField(default=timezone.now, db_index=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "bookings"
        ordering = ["-booked_at", "-id"]
        indexes = [models.Index(fields=["user", "-booked_at"], name="bookings_user_recent_idx")]
        constraints = [
            models.CheckConstraint(condition=models.Q(tickets__gte=1), name="bookings_tickets_at_least_one"),
        ]

    def __str__(self):
        return f"Booking {self.pk} for {self.event_id} by {self.user_id}"

    @property
    def total_price(self):
        return (Decimal(self.total_price_cents) / 100).quantize(Decimal("0.01"))

    @property
    def is_cancelled(self):
        return self.status == self.Status.CANCELLED
