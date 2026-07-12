from django.contrib import admin
from maintenance.models import MaintenanceLog

@admin.register(MaintenanceLog)
class MaintenanceLogAdmin(admin.ModelAdmin):
    list_display = ('vehicle', 'service_type', 'cost', 'date', 'status')
    list_filter = ('status', 'date')
    search_fields = ('service_type', 'vehicle__registration_number', 'vehicle__name_model')
