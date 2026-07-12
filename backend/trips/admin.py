from django.contrib import admin
from trips.models import Trip

@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = ('trip_number', 'source', 'destination', 'vehicle', 'driver', 'cargo_weight', 'planned_distance', 'status', 'revenue')
    list_filter = ('status', 'source', 'destination')
    search_fields = ('trip_number', 'source', 'destination')
