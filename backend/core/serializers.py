from django.db import transaction
from django.utils import timezone
from rest_framework import serializers
from .models import *


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email', 'role', 'phone', 'phone_verified']
        read_only_fields = ['phone_verified']


import re
from django.contrib.auth.password_validation import validate_password as django_validate_password
from django.core.exceptions import ValidationError as DjangoValidationError

NAME_RE = re.compile(r"^[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF][A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF' -]{1,39}$")
USERNAME_RE = re.compile(r'^[A-Za-z][A-Za-z0-9._]{2,29}$')


def normalize_phone(raw):
    p = re.sub(r'[\s\-().]', '', raw or '')
    if re.fullmatch(r'0\d{9}', p):        # local Tanzanian number, e.g. 0712345678
        p = '+255' + p[1:]
    elif re.fullmatch(r'255\d{9}', p):
        p = '+' + p
    return p


class RegisterSerializer(serializers.ModelSerializer):
    username = serializers.CharField(max_length=30)
    email = serializers.EmailField(max_length=254, error_messages={'invalid': 'Please enter a valid email address.', 'blank': 'Please enter your email address.', 'required': 'Please enter your email address.'})
    password = serializers.CharField(write_only=True, max_length=128)
    first_name = serializers.CharField(max_length=40)
    last_name = serializers.CharField(max_length=40)
    role = serializers.ChoiceField(choices=User.ROLES, default='customer')
    phone = serializers.CharField(max_length=20)

    class Meta:
        model = User
        fields = ['username', 'password', 'first_name', 'last_name', 'email', 'role', 'phone']

    def validate_email(self, v):
        v = v.strip().lower()
        if User.objects.filter(email__iexact=v).exists():
            raise serializers.ValidationError('That email is already registered.')
        return v
    def validate_username(self, v):
        if not USERNAME_RE.match(v):
            raise serializers.ValidationError('Use 3 to 30 letters, numbers, dots or underscores, starting with a letter.')
        if User.objects.filter(username__iexact=v).exists():
            raise serializers.ValidationError('That username is already taken.')
        return v

    def _name(self, v, label):
        if not NAME_RE.match(v):
            raise serializers.ValidationError('Please enter a valid ' + label.lower() + '.')
        return v

    def validate_first_name(self, v):
        return self._name(v, 'First name')

    def validate_last_name(self, v):
        return self._name(v, 'Last name')

    def validate_phone(self, v):
        p = normalize_phone(v)
        if not re.fullmatch(r'\+[1-9]\d{7,14}', p):
            raise serializers.ValidationError('Please enter a valid phone number.')
        if User.objects.filter(phone=p).exists():
            raise serializers.ValidationError('That phone number is already registered.')
        return p

    def validate_password(self, v):
        need = []
        if len(v) < 9:
            need.append('at least 9 characters')
        if not re.search(r'[a-z]', v):
            need.append('a lowercase letter')
        if not re.search(r'[A-Z]', v):
            need.append('a capital letter')
        if not re.search(r'[0-9]', v):
            need.append('a number')
        if not re.search(r'[^A-Za-z0-9]', v):
            need.append('a special character such as ! @ # $ %')
        if need:
            raise serializers.ValidationError('Password needs ' + ', '.join(need) + '.')
        try:
            django_validate_password(v)
        except DjangoValidationError as e:
            raise serializers.ValidationError(list(e.messages))
        return v
    def create(self, data):
        pw = data.pop('password')
        user = User(**data)
        user.set_password(pw)
        user.save()
        return user


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = '__all__'


class SalonSerializer(serializers.ModelSerializer):
    services = ServiceSerializer(many=True, read_only=True)

    class Meta:
        model = Salon
        fields = '__all__'
        read_only_fields = ['owner', 'status']


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'
        read_only_fields = ['seller', 'status']


class CategorySerializer(serializers.ModelSerializer):
    nominee_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = AwardCategory
        fields = ['id', 'name', 'year', 'is_open', 'results_public', 'nominee_count']


class NomineeSerializer(serializers.ModelSerializer):
    vote_count = serializers.SerializerMethodField()

    class Meta:
        model = Nominee
        fields = ['id', 'category', 'name', 'salon', 'photo', 'bio', 'vote_count']

    def get_vote_count(self, o):
        return getattr(o, 'vote_total', 0) if o.category.results_public else None


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        exclude = ['published']


class ArticleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Article
        exclude = ['published']


class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ['customer', 'created']

    def validate(self, a):
        if self.instance:
            if set(a) - {'status'}:
                raise serializers.ValidationError('Only the status can be changed.')
            return a
        if a['scheduled_at'] <= timezone.now():
            raise serializers.ValidationError('Choose a future time.')
        if a['service'].salon_id != a['salon'].id or a['salon'].status != 'approved':
            raise serializers.ValidationError('Invalid salon or service.')
        if a.get('at_home') and not a.get('address'):
            raise serializers.ValidationError('Address is required for at-home visits.')
        return a


class OrderLineOut(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['product', 'product_name', 'quantity', 'unit_price']


class OrderLineIn(serializers.Serializer):
    product = serializers.PrimaryKeyRelatedField(queryset=Product.objects.filter(status='approved'))
    quantity = serializers.IntegerField(min_value=1, max_value=50)


class OrderSerializer(serializers.ModelSerializer):
    items = OrderLineIn(many=True, write_only=True, allow_empty=False)
    lines = OrderLineOut(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'shipping_address', 'phone', 'total', 'status', 'created', 'items', 'lines']
        read_only_fields = ['total', 'status', 'created']

    @transaction.atomic
    def create(self, data):
        items = data.pop('items')
        order = Order.objects.create(customer=self.context['request'].user, **data)
        total = 0
        for it in items:
            p, q = it['product'], it['quantity']
            if p.stock < q:
                raise serializers.ValidationError(f'{p.name}: not enough stock')
            OrderItem.objects.create(order=order, product=p, quantity=q, unit_price=p.price)
            total += p.price * q
        order.total = total
        order.save()
        Payment.objects.create(order=order, amount=total)
        return order