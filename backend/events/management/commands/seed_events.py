from datetime import datetime, timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from events.models import Event

SAMPLE_EVENTS = [
    ("CON-114", "Prateek Kuhad Live", "NSCI Dome, Mumbai", "concert", 3, 19, 149900, 120),
    ("SPT-308", "Gujarat Titans vs Mumbai Indians", "Narendra Modi Stadium, Ahmedabad", "sports", 5, 19, 85000, 400),
    ("CNF-021", "PyCon India", "Bangalore International Exhibition Centre", "conference", 9, 9, 250000, 340),
    ("THR-045", "Tumhari Amrita", "Prithvi Theatre, Mumbai", "theatre", 12, 20, 60000, 48),
    ("CON-120", "Sunburn Arena", "Vagator, Goa", "concert", 18, 17, 320000, 1200),
    ("CNF-034", "Design Systems Meetup", "Ahmedabad University", "conference", 21, 10, 0, 80),
    ("SPT-312", "Pro Kabaddi: Gujarat Giants", "The Arena by TransStadia, Ahmedabad", "sports", 25, 20, 45000, 250),
    ("THR-052", "The Glass Menagerie", "NCPA Experimental Theatre, Mumbai", "theatre", 30, 19, 75000, 10),
]


class Command(BaseCommand):
    help = "Add sample upcoming events. Safe to run more than once."

    def handle(self, *args, **options):
        today = timezone.localdate()
        created = 0
        for code, name, venue, category, days, hour, price_cents, seats in SAMPLE_EVENTS:
            day = today + timedelta(days=days)
            starts_at = timezone.make_aware(datetime(day.year, day.month, day.day, hour, 30))
            _, was_created = Event.objects.get_or_create(
                code=code,
                defaults={
                    "name": name,
                    "venue": venue,
                    "category": category,
                    "starts_at": starts_at,
                    "price_cents": price_cents,
                    "seats_available": seats,
                },
            )
            created += int(was_created)
        self.stdout.write(self.style.SUCCESS(f"Added {created} events ({len(SAMPLE_EVENTS) - created} already existed)."))
