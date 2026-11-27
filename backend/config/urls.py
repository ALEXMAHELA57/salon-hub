from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from core import views as v

router = DefaultRouter()
router.register('salons', v.SalonViewSet, 'salon')
router.register('services', v.ServiceViewSet, 'service')
router.register('products', v.ProductViewSet, 'product')
router.register('categories', v.CategoryViewSet, 'category')
router.register('nominees', v.NomineeViewSet, 'nominee')
router.register('events', v.EventViewSet, 'event')
router.register('articles', v.ArticleViewSet, 'article')
router.register('bookings', v.BookingViewSet, 'booking')
router.register('orders', v.OrderViewSet, 'order')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api/auth/register/', v.RegisterView.as_view()),
    path('api/auth/token/', v.LoginView.as_view()),
    path('api/auth/token/refresh/', TokenRefreshView.as_view()),
    path('api/auth/me/', v.MeView.as_view()),
    path('api/auth/otp/send/', v.OTPSendView.as_view()),
    path('api/auth/otp/verify/', v.OTPVerifyView.as_view()),
    path('api/votes/', v.VoteView.as_view()),
    path('api/payments/webhook/', v.PaymentWebhookView.as_view()),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)