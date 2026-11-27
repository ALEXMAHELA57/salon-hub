import hashlib, hmac, secrets
from datetime import timedelta
from django.db import IntegrityError, transaction
from django.db.models import Count, F, Q
from django.utils import timezone
from django.conf import settings
from rest_framework import generics, mixins, status, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, BasePermission, IsAuthenticated, IsAuthenticatedOrReadOnly, SAFE_METHODS
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from .models import *
from .serializers import *
from .services import initiate_payment, send_sms


class IsOwnerOrReadOnly(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        return (getattr(obj, 'owner_id', None) or getattr(obj, 'seller_id', None)) == request.user.id


def need_role(user, role):
    if user.role != role:
        raise PermissionDenied(f'Only {role} accounts can do this.')


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'register'
    permission_classes = [AllowAny]


class MeView(generics.RetrieveAPIView):
    serializer_class = UserSerializer

    def get_object(self): return self.request.user


class OTPSendView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'otp'

    def post(self, request):
        phone = request.user.phone
        if not phone:
            return Response({'detail': 'No phone on account.'}, status=400)
        code = f'{secrets.randbelow(10**6):06d}'
        OTP.objects.create(phone=phone, code=code)
        send_sms(phone, f'Your Salon Hub code is {code}')
        return Response({'detail': 'Code sent.'})


class OTPVerifyView(APIView):
    def post(self, request):
        user, code = request.user, str(request.data.get('code', ''))
        otp = OTP.objects.filter(phone=user.phone, used=False, created__gte=timezone.now() - timedelta(minutes=10)).order_by('-created').first()
        if not otp or not secrets.compare_digest(otp.code, code):
            return Response({'detail': 'Invalid or expired code.'}, status=400)
        otp.used = True
        otp.save()
        user.phone_verified = True
        user.save()
        return Response({'detail': 'Phone verified.'})


class SalonViewSet(viewsets.ModelViewSet):
    serializer_class = SalonSerializer
    permission_classes = [IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    filterset_fields = ['city', 'country', 'business_type']
    search_fields = ['name', 'city', 'description']

    def get_queryset(self):
        q = Q(status='approved')
        if self.request.user.is_authenticated:
            q |= Q(owner=self.request.user)
        return Salon.objects.filter(q).prefetch_related('services').order_by('-created')

    def perform_create(self, s):
        need_role(self.request.user, 'professional')
        s.save(owner=self.request.user)


class ServiceViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    queryset = Service.objects.filter(salon__status='approved').order_by('id')
    filterset_fields = ['salon']

    def perform_create(self, s):
        if s.validated_data['salon'].owner_id != self.request.user.id:
            raise PermissionDenied('Not your salon.')
        s.save()

    def check_object_permissions(self, request, obj):
        super().check_object_permissions(request, obj)
        if request.method not in SAFE_METHODS and obj.salon.owner_id != request.user.id:
            raise PermissionDenied('Not your salon.')


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    search_fields = ['name', 'description']
    ordering_fields = ['price', 'created']

    def get_queryset(self):
        q = Q(status='approved')
        if self.request.user.is_authenticated:
            q |= Q(seller=self.request.user)
        return Product.objects.filter(q).order_by('-created')

    def perform_create(self, s):
        need_role(self.request.user, 'seller')
        s.save(seller=self.request.user)


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CategorySerializer
    queryset = AwardCategory.objects.annotate(nominee_count=Count('nominees', filter=Q(nominees__status='approved'))).order_by('-year', 'name')
    filterset_fields = ['year']
    permission_classes = [AllowAny]


class NomineeViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NomineeSerializer
    queryset = Nominee.objects.filter(status='approved').select_related('category').annotate(vote_total=Count('votes')).order_by('id')
    filterset_fields = ['category']
    permission_classes = [AllowAny]


class EventViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = EventSerializer
    queryset = Event.objects.filter(published=True)
    permission_classes = [AllowAny]


class ArticleViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ArticleSerializer
    queryset = Article.objects.filter(published=True)
    filterset_fields = ['category']
    permission_classes = [AllowAny]


class VoteView(APIView):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'vote'

    def post(self, request):
        user = request.user
        if not user.phone_verified:
            return Response({'detail': 'Verify your phone number before voting.'}, status=403)
        try:
            nominee = Nominee.objects.select_related('category').get(pk=request.data.get('nominee'), status='approved')
        except (Nominee.DoesNotExist, ValueError, TypeError):
            return Response({'detail': 'Unknown nominee.'}, status=404)
        if not nominee.category.is_open:
            return Response({'detail': 'Voting is closed for this category.'}, status=403)
        try:
            Vote.objects.create(user=user, category=nominee.category, nominee=nominee)
        except IntegrityError:
            return Response({'detail': 'You already voted in this category.'}, status=409)
        return Response({'detail': 'Vote recorded.'}, status=201)


class BookingViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin,
                     mixins.UpdateModelMixin, viewsets.GenericViewSet):
    serializer_class = BookingSerializer
    http_method_names = ['get', 'post', 'patch', 'head', 'options']

    def get_queryset(self):
        u = self.request.user
        return Booking.objects.filter(Q(customer=u) | Q(salon__owner=u))

    def perform_create(self, s):
        s.save(customer=self.request.user, status='pending')

    def perform_update(self, s):
        b = self.get_object()
        if b.salon.owner_id != self.request.user.id and s.validated_data.get('status') != 'cancelled':
            raise PermissionDenied('Only the salon can change this status.')
        s.save()


class OrderViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(customer=self.request.user).prefetch_related('lines__product')

    def create(self, request, *a, **kw):
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        order = s.save()
        info = initiate_payment(order.payments.first())
        return Response({**self.get_serializer(order).data, 'payment': info}, status=201)


class PaymentWebhookView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = []

    def post(self, request):
        secret = settings.PAYMENT_WEBHOOK_SECRET
        sig = request.headers.get('X-Signature', '')
        expected = hmac.new(secret.encode(), request.body, hashlib.sha256).hexdigest() if secret else ''
        if not secret or not hmac.compare_digest(sig, expected):
            return Response(status=403)
        with transaction.atomic():
            pay = Payment.objects.select_for_update().filter(reference=request.data.get('reference')).first()
            if not pay or pay.status == 'paid':
                return Response({'detail': 'ok'})
            if request.data.get('status') == 'paid':
                pay.status = 'paid'
                pay.save()
                pay.order.status = 'paid'
                pay.order.save()
                for line in pay.order.lines.select_related('product'):
                    Product.objects.filter(pk=line.product_id).update(stock=F('stock') - line.quantity)
            else:
                pay.status = 'failed'
                pay.save()
        return Response({'detail': 'ok'})

from rest_framework_simplejwt.views import TokenObtainPairView


class LoginView(TokenObtainPairView):
    """Standard login, limited to 10 attempts per minute per connection."""
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'login'
