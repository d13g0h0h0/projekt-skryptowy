import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

ADMINS = [
    {"username": "AdminHannaZipser", "email": "haniazipser2004@example.com"},
    {"username": "AdminDiegoOstojaKowalski", "email": "diegoostojakowalski@example.com"},
    {"username": "AdminBartlomiejRokowski", "email": "bartlomiejrokowski@example.com"},
]


class Command(BaseCommand):
    help = "Create admin (superuser) accounts using ADMIN_PASSWORD (skips existing)"

    @transaction.atomic
    def handle(self, *args, **opts):
        password = os.environ.get("ADMIN_PASSWORD")
        if not password:
            raise CommandError("ADMIN_PASSWORD is not set")

        User = get_user_model()

        for a in ADMINS:
            user, created = User.objects.get_or_create(
                username=a["username"],
                defaults={
                    "email": a["email"],
                    "is_staff": True,
                    "is_superuser": True,
                },
            )
            if created:
                user.set_password(password)
                user.save(update_fields=["password"])
                self.stdout.write(f"Created {user.username}")
            else:
                self.stdout.write(f"Exists  {user.username} (skipped)")

        self.stdout.write(self.style.SUCCESS("Admins done"))