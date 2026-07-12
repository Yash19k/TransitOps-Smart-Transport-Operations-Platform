from django.contrib import admin
from fleet.models import Vehicle

@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ('registration_number', 'name_model', 'type', 'maximum_load_capacity', 'odometer', 'status', 'region')
    list_filter = ('type', 'status', 'region')
    search_fields = ('registration_number', 'name_model')
