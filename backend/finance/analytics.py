from django.db.models import Sum
from fleet.models import Vehicle
from trips.models import Trip
from finance.models import FuelLog
from maintenance.models import MaintenanceLog
import decimal

def calculate_fuel_efficiency():
    distance_sum = Trip.objects.filter(status=Trip.StatusChoices.COMPLETED).aggregate(total=Sum('actual_distance'))['total'] or decimal.Decimal('0.00')
    liters_sum = FuelLog.objects.aggregate(total=Sum('liters'))['total'] or decimal.Decimal('0.00')
    if liters_sum <= 0:
        return 0.0
    return float(distance_sum / liters_sum)

def calculate_fleet_utilization():
    active_count = Vehicle.objects.exclude(status=Vehicle.StatusChoices.RETIRED).count()
    ontrip_count = Vehicle.objects.filter(status=Vehicle.StatusChoices.ON_TRIP).count()
    if active_count <= 0:
        return 0.0
    return float(ontrip_count / active_count * 100)

def calculate_operational_cost():
    fuel_cost = FuelLog.objects.aggregate(total=Sum('cost'))['total'] or decimal.Decimal('0.00')
    maint_cost = MaintenanceLog.objects.aggregate(total=Sum('cost'))['total'] or decimal.Decimal('0.00')
    return float(fuel_cost + maint_cost)

def calculate_vehicle_roi():
    revenue = Trip.objects.filter(status=Trip.StatusChoices.COMPLETED).aggregate(total=Sum('revenue'))['total'] or decimal.Decimal('0.00')
    maint_cost = MaintenanceLog.objects.aggregate(total=Sum('cost'))['total'] or decimal.Decimal('0.00')
    fuel_cost = FuelLog.objects.aggregate(total=Sum('cost'))['total'] or decimal.Decimal('0.00')
    acq_cost = Vehicle.objects.aggregate(total=Sum('acquisition_cost'))['total'] or decimal.Decimal('0.00')

    if acq_cost <= 0:
        return 0.0
    return float((revenue - maint_cost - fuel_cost) / acq_cost * 100)

def get_top_costliest_vehicles():
    vehicles = Vehicle.objects.all()
    vehicle_costs = []
    for vehicle in vehicles:
        fuel_cost = FuelLog.objects.filter(vehicle=vehicle).aggregate(total=Sum('cost'))['total'] or decimal.Decimal('0.00')
        maint_cost = MaintenanceLog.objects.filter(vehicle=vehicle).aggregate(total=Sum('cost'))['total'] or decimal.Decimal('0.00')
        total_cost = fuel_cost + maint_cost
        vehicle_costs.append({
            "vehicle": vehicle.id,
            "vehicle_registration": vehicle.registration_number,
            "vehicle_name": vehicle.name_model,
            "fuel_cost": float(fuel_cost),
            "maintenance_cost": float(maint_cost),
            "total_cost": float(total_cost)
        })
    vehicle_costs.sort(key=lambda x: x['total_cost'], reverse=True)
    return vehicle_costs[:5]
