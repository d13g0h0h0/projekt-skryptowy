# apps/tasks/management/commands/seed_users.py
import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction

USERS = [
    {"username": "HaniaZipser", "email": "haniazipser@example.com", "first_name": "Hania", "last_name": "Zipser"},
    {"username": "AlicjaKotowska", "email": "alicjakotowska@example.com", "first_name": "Alicja", "last_name": "Kotowska"},
    {"username": "AndrzejLas", "email": "andrzejlas@example.com", "first_name": "Andrzej", "last_name": "Las"},
]
#local use only!
PASSWORD="password123"

class Command(BaseCommand):
    help = "Create seed users (skips ones that already exist)"

    @transaction.atomic
    def handle(self, *args, **opts):
        User = get_user_model()

        for u in USERS:
            user, created = User.objects.get_or_create(
                username=u["username"],
                defaults={k: v for k, v in u.items() if k != "username"},
            )
            if created:
                user.set_password(PASSWORD)
                user.save(update_fields=["password"])
                self.stdout.write(f"Created {user.username}")
            else:
                self.stdout.write(f"Exists  {user.username} (skipped)")

        self.stdout.write(self.style.SUCCESS("Users done"))