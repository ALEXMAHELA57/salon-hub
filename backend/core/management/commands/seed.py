from django.core.management.base import BaseCommand
from core.models import AwardCategory

CATS = [('Best Barber of the Year', 2026), ('Best Hairstylist of the Year', 2025), ('Best Newcomer Barber', 2025),
        ('Best Natural Hair Stylist', 2025), ('Best Braiding Artist', 2025), ('Best Barbershop in Africa', 2025),
        ('Best Make-up Artist', 2026)]


class Command(BaseCommand):
    help = 'Create the award categories from the Salon Hub site'

    def handle(self, *a, **k):
        for n, y in CATS:
            AwardCategory.objects.get_or_create(name=n, year=y)
        self.stdout.write('Seeded award categories.')