"""python manage.py expire_subscriptions: run once a day (scheduled task / cron)."""

from django.core.management.base import BaseCommand

from subscriptions.services import expire_overdue_subscriptions


class Command(BaseCommand):
    help = "Mark subscriptions whose end date has passed as expired."

    def handle(self, *args, **options):
        count = expire_overdue_subscriptions()
        self.stdout.write(self.style.SUCCESS(f"{count} subscription(s) marked as expired."))
