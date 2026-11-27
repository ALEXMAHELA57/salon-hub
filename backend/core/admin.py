from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import *


@admin.action(description='Approve selected')
def approve(modeladmin, request, qs): qs.update(status='approved')


@admin.action(description='Reject selected')
def reject(modeladmin, request, qs): qs.update(status='rejected')


@admin.register(User)
class UA(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (('Salon Hub', {'fields': ('role', 'phone', 'phone_verified')}),)
    list_display = ('username', 'role', 'phone', 'phone_verified')


@admin.register(Salon)
class SalonA(admin.ModelAdmin):
    list_display = ('name', 'business_type', 'city', 'phone', 'status')
    list_filter = ('status', 'business_type', 'country')
    search_fields = ('name', 'phone', 'city')
    actions = [approve, reject]


@admin.register(Product)
class ProductA(admin.ModelAdmin):
    list_display = ('name', 'seller', 'price', 'stock', 'status')
    list_filter = ('status',)
    actions = [approve, reject]


@admin.register(Nominee)
class NomA(admin.ModelAdmin):
    list_display = ('name', 'category', 'status')
    list_filter = ('category', 'status')
    actions = [approve, reject]


@admin.register(AwardCategory)
class CatA(admin.ModelAdmin):
    list_display = ('name', 'year', 'is_open', 'results_public')
    list_editable = ('is_open', 'results_public')


@admin.register(Booking)
class BookA(admin.ModelAdmin):
    list_display = ('salon', 'customer', 'service', 'scheduled_at', 'status')
    list_filter = ('status',)


@admin.register(Order)
class OrderA(admin.ModelAdmin):
    list_display = ('id', 'customer', 'total', 'status', 'created')
    list_filter = ('status',)


admin.site.register([Service, Event, Article, Vote, Payment])