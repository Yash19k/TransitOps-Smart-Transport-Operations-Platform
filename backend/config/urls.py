"""
URL configuration for config project.
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from config.views import health_check
from fleet.views import dashboard_api, VehicleViewSet
from drivers.views import DriverViewSet
from trips.views import TripViewSet
from maintenance.views import MaintenanceViewSet
from finance.views import FuelLogViewSet, ExpenseViewSet, operational_cost_api, analytics_api, export_analytics_csv

router = DefaultRouter()
router.register('vehicles', VehicleViewSet, basename='vehicle')
router.register('drivers', DriverViewSet, basename='driver')
router.register('trips', TripViewSet, basename='trip')
router.register('maintenance', MaintenanceViewSet, basename='maintenance')
router.register('fuel-logs', FuelLogViewSet, basename='fuel-log')
router.register('expenses', ExpenseViewSet, basename='expense')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check, name='health-check'),
    path('api/auth/', include('accounts.urls')),
    path('api/dashboard/', dashboard_api, name='dashboard-api'),
    path('api/finance/operational-cost/', operational_cost_api, name='operational-cost'),
    path('api/analytics/', analytics_api, name='analytics-api'),
    path('api/analytics/export/csv/', export_analytics_csv, name='analytics-csv'),
    path('api/', include(router.urls)),
]
