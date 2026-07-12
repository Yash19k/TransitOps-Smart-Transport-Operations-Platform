from django.core.management.base import BaseCommand
from django.db import transaction
from fleet.models import Vehicle
from drivers.models import Driver
from trips.models import Trip
from maintenance.models import MaintenanceLog
from finance.models import FuelLog, Expense
from datetime import datetime

class Command(BaseCommand):
    help = 'Seeds realistic Indian transport demo data for TransitOps.'

    def handle(self, *args, **options):
        self.stdout.write(self.style.MIGRATE_HEADING("Seeding TransitOps Demo Data..."))

        # 1. Vehicles Data
        vehicles_data = [
            {"registration_number": "GJ01AB1201", "name_model": "Tata Ace Gold", "type": "Mini", "maximum_load_capacity": 750, "odometer": 48250, "acquisition_cost": 650000, "status": "Available", "region": "Ahmedabad"},
            {"registration_number": "GJ01AB1202", "name_model": "Ashok Leyland Dost+", "type": "Mini", "maximum_load_capacity": 1500, "odometer": 61420, "acquisition_cost": 850000, "status": "On Trip", "region": "Ahmedabad"},
            {"registration_number": "GJ01AB1203", "name_model": "Tata 407 Gold SFC", "type": "Truck", "maximum_load_capacity": 2500, "odometer": 89500, "acquisition_cost": 1250000, "status": "Available", "region": "Ahmedabad"},
            {"registration_number": "GJ05CD2201", "name_model": "Mahindra Bolero Pik-Up", "type": "Van", "maximum_load_capacity": 1700, "odometer": 55320, "acquisition_cost": 920000, "status": "In Shop", "region": "Surat"},
            {"registration_number": "GJ05CD2202", "name_model": "Tata Intra V50", "type": "Mini", "maximum_load_capacity": 1500, "odometer": 42180, "acquisition_cost": 880000, "status": "Available", "region": "Surat"},
            {"registration_number": "GJ06EF3101", "name_model": "Eicher Pro 2049", "type": "Truck", "maximum_load_capacity": 4900, "odometer": 112450, "acquisition_cost": 1850000, "status": "On Trip", "region": "Vadodara"},
            {"registration_number": "GJ06EF3102", "name_model": "Tata 709", "type": "Truck", "maximum_load_capacity": 6000, "odometer": 135600, "acquisition_cost": 2100000, "status": "Available", "region": "Vadodara"},
            {"registration_number": "GJ18GH4101", "name_model": "Ashok Leyland Bada Dost", "type": "Mini", "maximum_load_capacity": 1860, "odometer": 38200, "acquisition_cost": 990000, "status": "Available", "region": "Gandhinagar"},
            {"registration_number": "GJ18GH4102", "name_model": "Mahindra Furio 7", "type": "Truck", "maximum_load_capacity": 6950, "odometer": 76200, "acquisition_cost": 2400000, "status": "In Shop", "region": "Gandhinagar"},
            {"registration_number": "GJ27JK5101", "name_model": "Tata Yodha 2.0", "type": "Van", "maximum_load_capacity": 2000, "odometer": 67400, "acquisition_cost": 1050000, "status": "Available", "region": "Ahmedabad"},
            {"registration_number": "GJ27JK5102", "name_model": "Eicher Pro 3015", "type": "Truck", "maximum_load_capacity": 16000, "odometer": 184500, "acquisition_cost": 3200000, "status": "Retired", "region": "Ahmedabad"},
            {"registration_number": "GJ05CD2203", "name_model": "Tata Ultra T.7", "type": "Truck", "maximum_load_capacity": 4500, "odometer": 93600, "acquisition_cost": 1950000, "status": "Available", "region": "Surat"},
        ]

        # 2. Drivers Data
        drivers_data = [
            {"name": "Aarav Patel", "license_number": "GJ01DRV1001", "license_category": "LMV", "license_expiry_date": "2028-06-15", "contact_number": "9876501001", "safety_score": 94, "status": "Available"},
            {"name": "Rohan Shah", "license_number": "GJ01DRV1002", "license_category": "LMV-TR", "license_expiry_date": "2027-11-20", "contact_number": "9876501002", "safety_score": 88, "status": "On Trip"},
            {"name": "Dhruv Mehta", "license_number": "GJ05DRV1003", "license_category": "HMV", "license_expiry_date": "2029-03-10", "contact_number": "9876501003", "safety_score": 96, "status": "Available"},
            {"name": "Arjun Desai", "license_number": "GJ06DRV1004", "license_category": "HMV", "license_expiry_date": "2027-08-25", "contact_number": "9876501004", "safety_score": 91, "status": "On Trip"},
            {"name": "Kunal Joshi", "license_number": "GJ18DRV1005", "license_category": "LMV-TR", "license_expiry_date": "2028-01-18", "contact_number": "9876501005", "safety_score": 85, "status": "Available"},
            {"name": "Manav Trivedi", "license_number": "GJ01DRV1006", "license_category": "HMV", "license_expiry_date": "2026-05-01", "contact_number": "9876501006", "safety_score": 72, "status": "Suspended"},
            {"name": "Harsh Vora", "license_number": "GJ05DRV1007", "license_category": "LMV", "license_expiry_date": "2028-09-12", "contact_number": "9876501007", "safety_score": 89, "status": "Off Duty"},
            {"name": "Yash Soni", "license_number": "GJ06DRV1008", "license_category": "HMV", "license_expiry_date": "2029-02-14", "contact_number": "9876501008", "safety_score": 97, "status": "Available"},
            {"name": "Neel Parmar", "license_number": "GJ18DRV1009", "license_category": "LMV-TR", "license_expiry_date": "2027-05-30", "contact_number": "9876501009", "safety_score": 83, "status": "Available"},
            {"name": "Vivek Chauhan", "license_number": "GJ27DRV1010", "license_category": "HMV", "license_expiry_date": "2028-12-05", "contact_number": "9876501010", "safety_score": 92, "status": "Available"},
        ]

        # 3. Trips Data
        trips_data = [
            {"trip_number": "TRP-2026-001", "source": "Ahmedabad", "destination": "Gandhinagar", "vehicle_reg": "GJ01AB1201", "driver_lic": "GJ01DRV1001", "cargo_weight": 500, "planned_distance": 30, "actual_distance": 32, "status": "Completed", "revenue": 2500},
            {"trip_number": "TRP-2026-002", "source": "Vadodara", "destination": "Ahmedabad", "vehicle_reg": "GJ01AB1203", "driver_lic": "GJ05DRV1003", "cargo_weight": 2000, "planned_distance": 120, "actual_distance": 118, "status": "Completed", "revenue": 9500},
            {"trip_number": "TRP-2026-003", "source": "Surat", "destination": "Vadodara", "vehicle_reg": "GJ05CD2202", "driver_lic": "GJ18DRV1005", "cargo_weight": 1200, "planned_distance": 130, "actual_distance": 135, "status": "Completed", "revenue": 8000},
            {"trip_number": "TRP-2026-004", "source": "Vadodara", "destination": "Surat", "vehicle_reg": "GJ06EF3102", "driver_lic": "GJ06DRV1008", "cargo_weight": 4500, "planned_distance": 130, "actual_distance": 128, "status": "Completed", "revenue": 11000},
            {"trip_number": "TRP-2026-005", "source": "Gandhinagar", "destination": "Surat", "vehicle_reg": "GJ18GH4101", "driver_lic": "GJ18DRV1009", "cargo_weight": 1500, "planned_distance": 280, "actual_distance": 285, "status": "Completed", "revenue": 18000},
            {"trip_number": "TRP-2026-006", "source": "Ahmedabad", "destination": "Rajkot", "vehicle_reg": "GJ27JK5101", "driver_lic": "GJ27DRV1010", "cargo_weight": 1800, "planned_distance": 220, "actual_distance": 222, "status": "Completed", "revenue": 14000},
            {"trip_number": "TRP-2026-007", "source": "Surat", "destination": "Ahmedabad", "vehicle_reg": "GJ05CD2203", "driver_lic": "GJ05DRV1003", "cargo_weight": 4000, "planned_distance": 260, "actual_distance": 263, "status": "Completed", "revenue": 17000},
            {"trip_number": "TRP-2026-008", "source": "Ahmedabad", "destination": "Surat", "vehicle_reg": "GJ01AB1203", "driver_lic": "GJ06DRV1008", "cargo_weight": 2200, "planned_distance": 260, "actual_distance": 265, "status": "Completed", "revenue": 16000},
            {"trip_number": "TRP-2026-009", "source": "Ahmedabad", "destination": "Surat", "vehicle_reg": "GJ01AB1202", "driver_lic": "GJ01DRV1002", "cargo_weight": 1000, "planned_distance": 260, "actual_distance": None, "status": "Dispatched", "revenue": 15000},
            {"trip_number": "TRP-2026-010", "source": "Surat", "destination": "Vadodara", "vehicle_reg": "GJ06EF3101", "driver_lic": "GJ06DRV1004", "cargo_weight": 3500, "planned_distance": 130, "actual_distance": None, "status": "Dispatched", "revenue": 12000},
            {"trip_number": "TRP-2026-011", "source": "Ahmedabad", "destination": "Gandhinagar", "vehicle_reg": "GJ01AB1201", "driver_lic": "GJ01DRV1001", "cargo_weight": 400, "planned_distance": 30, "actual_distance": None, "status": "Draft", "revenue": 2000},
            {"trip_number": "TRP-2026-012", "source": "Gandhinagar", "destination": "Ahmedabad", "vehicle_reg": "GJ18GH4101", "driver_lic": "GJ18DRV1005", "cargo_weight": 1000, "planned_distance": 30, "actual_distance": None, "status": "Draft", "revenue": 2500},
            {"trip_number": "TRP-2026-013", "source": "Ahmedabad", "destination": "Rajkot", "vehicle_reg": "GJ27JK5101", "driver_lic": "GJ27DRV1010", "cargo_weight": 1500, "planned_distance": 220, "actual_distance": None, "status": "Draft", "revenue": 13000},
            {"trip_number": "TRP-2026-014", "source": "Surat", "destination": "Ahmedabad", "vehicle_reg": "GJ05CD2202", "driver_lic": "GJ05DRV1007", "cargo_weight": 1100, "planned_distance": 260, "actual_distance": None, "status": "Cancelled", "revenue": 0},
            {"trip_number": "TRP-2026-015", "source": "Ahmedabad", "destination": "Vadodara", "vehicle_reg": "GJ01AB1203", "driver_lic": "GJ05DRV1003", "cargo_weight": 1800, "planned_distance": 120, "actual_distance": None, "status": "Cancelled", "revenue": 0},
        ]

        # 4. Maintenance Data
        maintenance_data = [
            {"vehicle_reg": "GJ05CD2201", "service_type": "Brake Inspection", "description": "Brake pads wore out, replacing front discs.", "cost": 5500.00, "date": "2026-07-10", "status": "Active"},
            {"vehicle_reg": "GJ18GH4102", "service_type": "Engine Service", "description": "Engine misfire diagnostic and spark plug change.", "cost": 12500.00, "date": "2026-07-11", "status": "Active"},
            {"vehicle_reg": "GJ01AB1201", "service_type": "Oil Change", "description": "Routine oil filter replacement and lube.", "cost": 3200.00, "date": "2026-05-15", "status": "Completed"},
            {"vehicle_reg": "GJ01AB1203", "service_type": "Tyre Replacement", "description": "Replaced rear dual tyres due to tread wear.", "cost": 28000.00, "date": "2026-06-02", "status": "Completed"},
            {"vehicle_reg": "GJ06EF3102", "service_type": "Suspension Check", "description": "Repaired front leaf spring suspension.", "cost": 15400.00, "date": "2026-06-18", "status": "Completed"},
            {"vehicle_reg": "GJ27JK5101", "service_type": "General Service", "description": "Comprehensive service including filters, alignments, checks.", "cost": 8500.00, "date": "2026-04-10", "status": "Completed"},
        ]

        # 5. Fuel Logs Data
        fuel_logs_data = [
            {"vehicle_reg": "GJ01AB1201", "liters": 35.5, "cost": 3200.00, "date": "2026-06-01"},
            {"vehicle_reg": "GJ01AB1201", "liters": 38.0, "cost": 3420.00, "date": "2026-06-15"},
            {"vehicle_reg": "GJ01AB1202", "liters": 55.0, "cost": 4950.00, "date": "2026-06-05"},
            {"vehicle_reg": "GJ01AB1202", "liters": 60.0, "cost": 5400.00, "date": "2026-06-20"},
            {"vehicle_reg": "GJ01AB1203", "liters": 85.0, "cost": 7650.00, "date": "2026-06-02"},
            {"vehicle_reg": "GJ01AB1203", "liters": 90.0, "cost": 8100.00, "date": "2026-06-18"},
            {"vehicle_reg": "GJ05CD2202", "liters": 45.0, "cost": 4050.00, "date": "2026-06-10"},
            {"vehicle_reg": "GJ05CD2202", "liters": 48.0, "cost": 4320.00, "date": "2026-06-25"},
            {"vehicle_reg": "GJ06EF3101", "liters": 120.0, "cost": 10800.00, "date": "2026-06-04"},
            {"vehicle_reg": "GJ06EF3101", "liters": 130.0, "cost": 11700.00, "date": "2026-06-22"},
            {"vehicle_reg": "GJ06EF3102", "liters": 140.0, "cost": 12600.00, "date": "2026-06-11"},
            {"vehicle_reg": "GJ06EF3102", "liters": 145.0, "cost": 13050.00, "date": "2026-06-28"},
            {"vehicle_reg": "GJ18GH4101", "liters": 50.0, "cost": 4500.00, "date": "2026-06-06"},
            {"vehicle_reg": "GJ18GH4101", "liters": 52.0, "cost": 4680.00, "date": "2026-06-21"},
            {"vehicle_reg": "GJ27JK5101", "liters": 58.0, "cost": 5220.00, "date": "2026-06-08"},
            {"vehicle_reg": "GJ27JK5101", "liters": 62.0, "cost": 5580.00, "date": "2026-06-24"},
            {"vehicle_reg": "GJ05CD2203", "liters": 110.0, "cost": 9900.00, "date": "2026-06-12"},
            {"vehicle_reg": "GJ05CD2203", "liters": 115.0, "cost": 10350.00, "date": "2026-06-29"},
        ]

        # 6. Expenses Data
        expenses_data = [
            {"vehicle_reg": "GJ01AB1201", "expense_type": "Toll", "amount": 150.00, "date": "2026-06-01"},
            {"vehicle_reg": "GJ01AB1202", "expense_type": "Toll", "amount": 350.00, "date": "2026-06-05"},
            {"vehicle_reg": "GJ01AB1203", "expense_type": "Toll", "amount": 450.00, "date": "2026-06-02"},
            {"vehicle_reg": "GJ06EF3101", "expense_type": "Toll", "amount": 650.00, "date": "2026-06-04"},
            {"vehicle_reg": "GJ06EF3102", "expense_type": "Toll", "amount": 800.00, "date": "2026-06-11"},
            {"vehicle_reg": "GJ01AB1203", "expense_type": "Maintenance", "amount": 1200.00, "date": "2026-06-10"},
            {"vehicle_reg": "GJ06EF3102", "expense_type": "Maintenance", "amount": 2400.00, "date": "2026-06-15"},
            {"vehicle_reg": "GJ18GH4101", "expense_type": "Other", "amount": 500.00, "date": "2026-06-07"},
            {"vehicle_reg": "GJ27JK5101", "expense_type": "Other", "amount": 1500.00, "date": "2026-06-09"},
            {"vehicle_reg": "GJ05CD2203", "expense_type": "Other", "amount": 3500.00, "date": "2026-06-13"},
        ]

        with transaction.atomic():
            # Seed Vehicles
            vehicles_created = 0
            for v in vehicles_data:
                vehicle, created = Vehicle.objects.update_or_create(
                    registration_number=v["registration_number"],
                    defaults={
                        "name_model": v["name_model"],
                        "type": v["type"],
                        "maximum_load_capacity": v["maximum_load_capacity"],
                        "odometer": v["odometer"],
                        "acquisition_cost": v["acquisition_cost"],
                        "status": v["status"],
                        "region": v["region"],
                    }
                )
                if created:
                    vehicles_created += 1

            # Seed Drivers
            drivers_created = 0
            for d in drivers_data:
                driver, created = Driver.objects.update_or_create(
                    license_number=d["license_number"],
                    defaults={
                        "name": d["name"],
                        "license_category": d["license_category"],
                        "license_expiry_date": datetime.strptime(d["license_expiry_date"], "%Y-%m-%d").date(),
                        "contact_number": d["contact_number"],
                        "safety_score": d["safety_score"],
                        "status": d["status"],
                    }
                )
                if created:
                    drivers_created += 1

            # Seed Trips
            trips_created = 0
            for t in trips_data:
                vehicle = Vehicle.objects.get(registration_number=t["vehicle_reg"])
                driver = Driver.objects.get(license_number=t["driver_lic"])
                trip, created = Trip.objects.update_or_create(
                    trip_number=t["trip_number"],
                    defaults={
                        "source": t["source"],
                        "destination": t["destination"],
                        "vehicle": vehicle,
                        "driver": driver,
                        "cargo_weight": t["cargo_weight"],
                        "planned_distance": t["planned_distance"],
                        "actual_distance": t["actual_distance"],
                        "status": t["status"],
                        "revenue": t["revenue"],
                    }
                )
                if created:
                    trips_created += 1

            # Seed Maintenance logs
            maintenance_created = 0
            for m in maintenance_data:
                vehicle = Vehicle.objects.get(registration_number=m["vehicle_reg"])
                log, created = MaintenanceLog.objects.update_or_create(
                    vehicle=vehicle,
                    service_type=m["service_type"],
                    date=datetime.strptime(m["date"], "%Y-%m-%d").date(),
                    defaults={
                        "description": m["description"],
                        "cost": m["cost"],
                        "status": m["status"],
                    }
                )
                if created:
                    maintenance_created += 1

            # Seed Fuel logs
            fuel_created = 0
            for f in fuel_logs_data:
                vehicle = Vehicle.objects.get(registration_number=f["vehicle_reg"])
                log, created = FuelLog.objects.get_or_create(
                    vehicle=vehicle,
                    date=datetime.strptime(f["date"], "%Y-%m-%d").date(),
                    liters=f["liters"],
                    defaults={
                        "cost": f["cost"],
                    }
                )
                if created:
                    fuel_created += 1

            # Seed Expenses
            expenses_created = 0
            for ex in expenses_data:
                vehicle = Vehicle.objects.get(registration_number=ex["vehicle_reg"])
                expense, created = Expense.objects.get_or_create(
                    vehicle=vehicle,
                    date=datetime.strptime(ex["date"], "%Y-%m-%d").date(),
                    expense_type=ex["expense_type"],
                    amount=ex["amount"],
                )
                if created:
                    expenses_created += 1

        self.stdout.write(self.style.SUCCESS(f"Successfully seeded: {vehicles_created} vehicles, {drivers_created} drivers, {trips_created} trips, {maintenance_created} maintenance logs, {fuel_created} fuel logs, {expenses_created} expenses."))
