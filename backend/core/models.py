import uuid
from django.contrib.auth.models import AbstractUser
from django.db import models
from .validators import IMG

STATUS = [('pending', 'Pending'), ('approved', 'Approved'), ('rejected', 'Rejected')]
BUSINESS_TYPES = [('barbershop', 'Barbershop'), ('salon', 'Hair salon'), ('spa', 'Spa'), ('nails', 'Nail studio'),
                  ('makeup', 'Make-up studio'), ('braiding', 'Braiding studio'), ('academy', 'Training academy')]


class User(AbstractUser):
    ROLES = [('customer', 'Customer'), ('professional', 'Professional'), ('seller', 'Seller')]
    role = models.CharField(max_length=15, choices=ROLES, default='customer')
    phone = models.CharField(max_length=20, unique=True, null=True, blank=True)
    phone_verified = models.BooleanField(default=False)


class OTP(models.Model):
    phone = models.CharField(max_length=20, db_index=True)
    code = models.CharField(max_length=6)
    used = models.BooleanField(default=False)
    created = models.DateTimeField(auto_now_add=True)


class Salon(models.Model):
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='salons')
    name = models.CharField(max_length=140)
    business_type = models.CharField(max_length=20, choices=BUSINESS_TYPES, default='salon')
    country = models.CharField(max_length=60, default='Tanzania')
    city = models.CharField(max_length=80)
    address = models.CharField(max_length=200, blank=True)
    phone = models.CharField(max_length=20)
    description = models.TextField(blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    logo = models.ImageField(upload_to='salons/', blank=True, validators=IMG)
    status = models.CharField(max_length=10, choices=STATUS, default='pending')
    created = models.DateTimeField(auto_now_add=True)

    def __str__(self): return self.name


class Service(models.Model):
    salon = models.ForeignKey(Salon, on_delete=models.CASCADE, related_name='services')
    name = models.CharField(max_length=120)
    price = models.DecimalField(max_digits=12, decimal_places=2)
    duration_minutes = models.PositiveIntegerField(default=30)

    def __str__(self): return f'{self.name} ({self.salon})'


class Product(models.Model):
    seller = models.ForeignKey(User, on_delete=models.CASCADE, related_name='products')
    name = models.CharField(max_length=140)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=12, decimal_places=2)
    old_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    image = models.ImageField(upload_to='products/', blank=True, validators=IMG)
    stock = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=10, choices=STATUS, default='pending')
    created = models.DateTimeField(auto_now_add=True)

    def __str__(self): return self.name


class AwardCategory(models.Model):
    name = models.CharField(max_length=140)
    year = models.PositiveIntegerField()
    is_open = models.BooleanField(default=True)
    results_public = models.BooleanField(default=False)

    class Meta:
        unique_together = ('name', 'year')
        verbose_name_plural = 'award categories'

    def __str__(self): return f'{self.name} {self.year}'


class Nominee(models.Model):
    category = models.ForeignKey(AwardCategory, on_delete=models.CASCADE, related_name='nominees')
    name = models.CharField(max_length=140)
    salon = models.ForeignKey(Salon, on_delete=models.SET_NULL, null=True, blank=True)
    photo = models.ImageField(upload_to='nominees/', blank=True, validators=IMG)
    bio = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=STATUS, default='pending')

    def __str__(self): return self.name


class Vote(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='votes')
    category = models.ForeignKey(AwardCategory, on_delete=models.CASCADE)
    nominee = models.ForeignKey(Nominee, on_delete=models.CASCADE, related_name='votes')
    created = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=['user', 'category'], name='one_vote_per_category')]


class Event(models.Model):
    title = models.CharField(max_length=160)
    description = models.TextField(blank=True)
    venue = models.CharField(max_length=200, blank=True)
    date = models.DateField()
    image = models.ImageField(upload_to='events/', blank=True, validators=IMG)
    published = models.BooleanField(default=True)

    class Meta: ordering = ['date']
    def __str__(self): return self.title


class Article(models.Model):
    CATS = [('tips', 'Tips'), ('tutorials', 'Tutorials'), ('news', 'News')]
    title = models.CharField(max_length=180)
    category = models.CharField(max_length=12, choices=CATS, default='tips')
    author_name = models.CharField(max_length=100)
    body = models.TextField()
    cover = models.ImageField(upload_to='articles/', blank=True, validators=IMG)
    published = models.BooleanField(default=False)
    created = models.DateTimeField(auto_now_add=True)

    class Meta: ordering = ['-created']
    def __str__(self): return self.title


class Booking(models.Model):
    STATES = [('pending', 'Pending'), ('confirmed', 'Confirmed'), ('completed', 'Completed'), ('cancelled', 'Cancelled')]
    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookings')
    salon = models.ForeignKey(Salon, on_delete=models.CASCADE, related_name='bookings')
    service = models.ForeignKey(Service, on_delete=models.PROTECT)
    scheduled_at = models.DateTimeField()
    at_home = models.BooleanField(default=False)
    address = models.CharField(max_length=200, blank=True)
    note = models.CharField(max_length=300, blank=True)
    status = models.CharField(max_length=10, choices=STATES, default='pending')
    created = models.DateTimeField(auto_now_add=True)

    class Meta: ordering = ['-scheduled_at']


class Order(models.Model):
    STATES = [('pending', 'Pending payment'), ('paid', 'Paid'), ('shipped', 'Shipped'), ('cancelled', 'Cancelled')]
    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='orders')
    shipping_address = models.CharField(max_length=250)
    phone = models.CharField(max_length=20)
    total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    status = models.CharField(max_length=10, choices=STATES, default='pending')
    created = models.DateTimeField(auto_now_add=True)

    class Meta: ordering = ['-created']


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='lines')
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)


class Payment(models.Model):
    STATES = [('pending', 'Pending'), ('paid', 'Paid'), ('failed', 'Failed')]
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='payments')
    reference = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    provider = models.CharField(max_length=30, default='unconfigured')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=10, choices=STATES, default='pending')
    created = models.DateTimeField(auto_now_add=True)