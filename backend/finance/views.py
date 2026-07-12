import csv
import decimal
from django.http import HttpResponse
from django.db.models import Sum
from rest_framework.viewsets import ModelViewSet
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsFinancialAnalystOrReadOnly
from fleet.models import Vehicle
from finance.models import FuelLog, Expense
from maintenance.models import MaintenanceLog
from finance.serializers import FuelLogSerializer, ExpenseSerializer
from finance import analytics

class FuelLogViewSet(ModelViewSet):
    queryset = FuelLog.objects.all()
    serializer_class = FuelLogSerializer
    permission_classes = [IsFinancialAnalystOrReadOnly]
    http_method_names = ['get', 'post', 'head', 'options'] # Excludes delete, put, patch

class ExpenseViewSet(ModelViewSet):
    queryset = Expense.objects.all()
    serializer_class = ExpenseSerializer
    permission_classes = [IsFinancialAnalystOrReadOnly]
    http_method_names = ['get', 'post', 'head', 'options'] # Excludes delete, put, patch

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def operational_cost_api(request):
    vehicles = Vehicle.objects.all()
    results = []
    for vehicle in vehicles:
        fuel_cost_agg = FuelLog.objects.filter(vehicle=vehicle).aggregate(total=Sum('cost'))
        fuel_cost = fuel_cost_agg['total'] or decimal.Decimal('0.00')

        maint_cost_agg = MaintenanceLog.objects.filter(vehicle=vehicle).aggregate(total=Sum('cost'))
        maint_cost = maint_cost_agg['total'] or decimal.Decimal('0.00')

        total_cost = fuel_cost + maint_cost

        results.append({
            "vehicle": vehicle.id,
            "vehicle_registration": vehicle.registration_number,
            "vehicle_name": vehicle.name_model,
            "fuel_cost": float(fuel_cost),
            "maintenance_cost": float(maint_cost),
            "total_operational_cost": float(total_cost)
        })

    return Response(results)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def analytics_api(request):
    data = {
        "fuel_efficiency": analytics.calculate_fuel_efficiency(),
        "fleet_utilization": analytics.calculate_fleet_utilization(),
        "operational_cost": analytics.calculate_operational_cost(),
        "vehicle_roi": analytics.calculate_vehicle_roi(),
        "monthly_revenue": [],
        "top_costliest_vehicles": analytics.get_top_costliest_vehicles()
    }
    return Response(data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def export_analytics_csv(request):
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="analytics.csv"'

    writer = csv.writer(response)
    writer.writerow(['Metric', 'Value'])
    writer.writerow(['Fuel Efficiency', f"{analytics.calculate_fuel_efficiency():.2f} km/L"])
    writer.writerow(['Fleet Utilization', f"{analytics.calculate_fleet_utilization():.2f} %"])
    writer.writerow(['Operational Cost', f"INR {analytics.calculate_operational_cost():.2f}"])
    writer.writerow(['Vehicle ROI', f"{analytics.calculate_vehicle_roi():.2f} %"])

    writer.writerow([])

    writer.writerow(['Top Costliest Vehicles'])
    writer.writerow(['Registration', 'Vehicle', 'Fuel Cost', 'Maintenance Cost', 'Total Cost'])
    for v in analytics.get_top_costliest_vehicles():
        writer.writerow([
            v['vehicle_registration'],
            v['vehicle_name'],
            v['fuel_cost'],
            v['maintenance_cost'],
            v['total_cost']
        ])

    return response
