from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet
from accounts.permissions import IsFleetManagerOrReadOnly
from fleet.models import Vehicle
from fleet.serializers import VehicleSerializer
from trips.models import Trip
from drivers.models import Driver

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_api(request):
    vehicle_type = request.query_params.get('vehicle_type')
    status = request.query_params.get('status')
    region = request.query_params.get('region')

    # Base Queries
    vehicles = Vehicle.objects.all()
    trips = Trip.objects.all()

    # Filter vehicles
    if vehicle_type and vehicle_type != 'All':
        vehicles = vehicles.filter(type=vehicle_type)
    if status and status != 'All':
        vehicles = vehicles.filter(status=status)
    if region and region != 'All':
        vehicles = vehicles.filter(region=region)

    # Scoped Trips
    trips = trips.filter(vehicle__in=vehicles)
    active_driver_ids = trips.filter(status='Dispatched').values_list('driver_id', flat=True)

    # Count calculations
    active_vehicles_count = vehicles.exclude(status='Retired').count()
    available_vehicles_count = vehicles.filter(status='Available').count()
    vehicles_in_maintenance_count = vehicles.filter(status='In Shop').count()

    active_trips_count = trips.filter(status='Dispatched').count()
    pending_trips_count = trips.filter(status='Draft').count()

    # Drivers On Duty: Drivers with status On Trip
    if vehicle_type or status or region:
        drivers_on_duty_count = Driver.objects.filter(id__in=active_driver_ids, status='On Trip').count()
    else:
        drivers_on_duty_count = Driver.objects.filter(status='On Trip').count()

    # Fleet Utilization
    on_trip_vehicles_count = vehicles.filter(status='On Trip').count()
    if active_vehicles_count > 0:
        fleet_utilization = round((on_trip_vehicles_count / active_vehicles_count) * 100, 2)
    else:
        fleet_utilization = 0

    # Recent Trips (Limit to latest 5)
    recent_trips_qs = trips.order_by('-id')[:5]
    recent_trips = []
    for t in recent_trips_qs:
        recent_trips.append({
            "trip_number": t.trip_number,
            "vehicle": f"{t.vehicle.name_model} ({t.vehicle.registration_number})",
            "driver": t.driver.name,
            "status": t.status
        })

    # Vehicle status breakdown
    vehicle_status = {
        "available": vehicles.filter(status='Available').count(),
        "on_trip": vehicles.filter(status='On Trip').count(),
        "in_shop": vehicles.filter(status='In Shop').count(),
        "retired": vehicles.filter(status='Retired').count()
    }

    return Response({
        "active_vehicles": active_vehicles_count,
        "available_vehicles": available_vehicles_count,
        "vehicles_in_maintenance": vehicles_in_maintenance_count,
        "active_trips": active_trips_count,
        "pending_trips": pending_trips_count,
        "drivers_on_duty": drivers_on_duty_count,
        "fleet_utilization": fleet_utilization,
        "recent_trips": recent_trips,
        "vehicle_status": vehicle_status
    })


class VehicleViewSet(ModelViewSet):
    queryset = Vehicle.objects.all()
    serializer_class = VehicleSerializer
    permission_classes = [IsFleetManagerOrReadOnly]

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Query parameters filtering
        vehicle_type = self.request.query_params.get('type')
        status = self.request.query_params.get('status')
        search_query = self.request.query_params.get('registration_number') or self.request.query_params.get('q')

        if vehicle_type and vehicle_type != 'All':
            queryset = queryset.filter(type=vehicle_type)
        if status and status != 'All':
            queryset = queryset.filter(status=status)
        if search_query:
            queryset = queryset.filter(registration_number__icontains=search_query)

        return queryset

    @action(detail=False, methods=['get'])
    def available(self, request):
        vehicles = Vehicle.objects.filter(status=Vehicle.StatusChoices.AVAILABLE)
        data = vehicles.values('id', 'registration_number', 'name_model', 'maximum_load_capacity', 'odometer')
        return Response(data)
