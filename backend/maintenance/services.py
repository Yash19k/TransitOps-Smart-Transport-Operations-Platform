from django.db import transaction
from django.core.exceptions import ValidationError
from fleet.models import Vehicle
from maintenance.models import MaintenanceLog

def create_maintenance_log(vehicle_id, service_type, description, cost, date):
    with transaction.atomic():
        vehicle = Vehicle.objects.select_for_update().get(pk=vehicle_id)

        # Validations
        if vehicle.status == Vehicle.StatusChoices.ON_TRIP:
            raise ValidationError("Vehicle is currently on a trip and cannot be put in maintenance.")
        if vehicle.status == Vehicle.StatusChoices.RETIRED:
            raise ValidationError("Vehicle is retired and cannot be put in maintenance.")
        if vehicle.status == Vehicle.StatusChoices.IN_SHOP:
            raise ValidationError("Vehicle is already in maintenance.")

        active_log_exists = MaintenanceLog.objects.filter(
            vehicle=vehicle,
            status=MaintenanceLog.StatusChoices.ACTIVE
        ).exists()
        if active_log_exists:
            raise ValidationError("Vehicle already has an active maintenance record.")

        # Update Vehicle Status to In Shop
        vehicle.status = Vehicle.StatusChoices.IN_SHOP
        vehicle.save()

        # Create Maintenance Log (defaults to Active)
        log = MaintenanceLog.objects.create(
            vehicle=vehicle,
            service_type=service_type,
            description=description,
            cost=cost,
            date=date,
            status=MaintenanceLog.StatusChoices.ACTIVE
        )
        return log

def close_maintenance_log(log_id):
    with transaction.atomic():
        log = MaintenanceLog.objects.select_for_update().get(pk=log_id)
        vehicle = Vehicle.objects.select_for_update().get(pk=log.vehicle_id)

        if log.status != MaintenanceLog.StatusChoices.ACTIVE:
            raise ValidationError("Only active maintenance logs can be closed.")

        log.status = MaintenanceLog.StatusChoices.COMPLETED
        log.save()

        if vehicle.status != Vehicle.StatusChoices.RETIRED:
            vehicle.status = Vehicle.StatusChoices.AVAILABLE
            vehicle.save()

        return log
