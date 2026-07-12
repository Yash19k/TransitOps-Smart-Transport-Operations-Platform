import datetime
import decimal
from django.db import transaction
from django.core.exceptions import ValidationError
from trips.models import Trip
from fleet.models import Vehicle
from drivers.models import Driver
from finance.models import FuelLog

def dispatch_trip(trip_id):
    with transaction.atomic():
        # Lock records using select_for_update to avoid race conditions
        trip = Trip.objects.select_for_update().get(pk=trip_id)
        vehicle = Vehicle.objects.select_for_update().get(pk=trip.vehicle_id)
        driver = Driver.objects.select_for_update().get(pk=trip.driver_id)

        # 1. Trip status check
        if trip.status != Trip.StatusChoices.DRAFT:
            raise ValidationError("Trip must be in Draft status to be dispatched.")

        # 2,3,4,5. Vehicle checks
        if vehicle.status != Vehicle.StatusChoices.AVAILABLE:
            raise ValidationError(f"Vehicle is not Available (Current: {vehicle.status}).")

        # 6,7,8,9. Driver checks
        if driver.status != Driver.StatusChoices.AVAILABLE:
            raise ValidationError(f"Driver is not Available (Current: {driver.status}).")

        today = datetime.date.today()
        if driver.license_expiry_date < today:
            raise ValidationError(f"Driver's license has expired (Expiry: {driver.license_expiry_date}).")

        # 10. Capacity check
        if trip.cargo_weight > vehicle.maximum_load_capacity:
            raise ValidationError(
                f"Cargo weight ({trip.cargo_weight} kg) exceeds vehicle capacity ({vehicle.maximum_load_capacity} kg)."
            )

        # Update and save within same transaction
        trip.status = Trip.StatusChoices.DISPATCHED
        trip.save()

        vehicle.status = Vehicle.StatusChoices.ON_TRIP
        vehicle.save()

        driver.status = Driver.StatusChoices.ON_TRIP
        driver.save()

def complete_trip(trip_id, final_odometer, fuel_consumed):
    with transaction.atomic():
        trip = Trip.objects.select_for_update().get(pk=trip_id)
        vehicle = Vehicle.objects.select_for_update().get(pk=trip.vehicle_id)
        driver = Driver.objects.select_for_update().get(pk=trip.driver_id)

        # State check
        if trip.status != Trip.StatusChoices.DISPATCHED:
            raise ValidationError("Only dispatched trips can be completed.")

        # Cast float/int inputs to Decimal to prevent type comparison errors
        final_odometer_dec = decimal.Decimal(str(final_odometer))
        fuel_consumed_dec = decimal.Decimal(str(fuel_consumed))

        # Odometer validation
        if final_odometer_dec < vehicle.odometer:
            raise ValidationError(
                f"Final odometer ({final_odometer_dec}) cannot be less than current vehicle odometer ({vehicle.odometer})."
            )

        # Fuel consumption validation
        if fuel_consumed_dec <= 0:
            raise ValidationError("Fuel consumed must be greater than 0.")

        # Update Odometer & Statuses
        initial_odometer = vehicle.odometer
        actual_distance = final_odometer_dec - initial_odometer

        vehicle.odometer = final_odometer_dec
        vehicle.status = Vehicle.StatusChoices.AVAILABLE
        vehicle.save()

        driver.status = Driver.StatusChoices.AVAILABLE
        driver.save()

        trip.status = Trip.StatusChoices.COMPLETED
        trip.actual_distance = actual_distance
        trip.save()

        # Create zero-cost FuelLog
        FuelLog.objects.create(
            vehicle=vehicle,
            liters=fuel_consumed_dec,
            cost=decimal.Decimal("0.00"),
            date=datetime.date.today()
        )

def cancel_trip(trip_id):
    with transaction.atomic():
        trip = Trip.objects.select_for_update().get(pk=trip_id)
        vehicle = Vehicle.objects.select_for_update().get(pk=trip.vehicle_id)
        driver = Driver.objects.select_for_update().get(pk=trip.driver_id)

        if trip.status == Trip.StatusChoices.DRAFT:
            trip.status = Trip.StatusChoices.CANCELLED
            trip.save()
        elif trip.status == Trip.StatusChoices.DISPATCHED:
            trip.status = Trip.StatusChoices.CANCELLED
            trip.save()

            vehicle.status = Vehicle.StatusChoices.AVAILABLE
            vehicle.save()

            driver.status = Driver.StatusChoices.AVAILABLE
            driver.save()
        elif trip.status == Trip.StatusChoices.COMPLETED:
            raise ValidationError("Completed trips cannot be cancelled.")
        elif trip.status == Trip.StatusChoices.CANCELLED:
            raise ValidationError("Trip is already cancelled.")
