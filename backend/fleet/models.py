from django.db import models
from django.core.validators import MinValueValidator
from django.core.exceptions import ValidationError

class Vehicle(models.Model):
    class StatusChoices(models.TextChoices):
        AVAILABLE = 'Available', 'Available'
        ON_TRIP = 'On Trip', 'On Trip'
        IN_SHOP = 'In Shop', 'In Shop'
        RETIRED = 'Retired', 'Retired'

    class TypeChoices(models.TextChoices):
        VAN = 'Van', 'Van'
        TRUCK = 'Truck', 'Truck'
        MINI = 'Mini', 'Mini'

    registration_number = models.CharField(max_length=20, unique=True)
    name_model = models.CharField(max_length=100)
    type = models.CharField(max_length=20, choices=TypeChoices.choices)
    maximum_load_capacity = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        validators=[MinValueValidator(0.01, message="Maximum load capacity must be greater than 0.")]
    )
    odometer = models.DecimalField(
        max_digits=12, 
        decimal_places=2, 
        validators=[MinValueValidator(0.0, message="Odometer must be greater than or equal to 0.")]
    )
    acquisition_cost = models.DecimalField(
        max_digits=14, 
        decimal_places=2, 
        validators=[MinValueValidator(0.0, message="Acquisition cost must be greater than or equal to 0.")]
    )
    status = models.CharField(
        max_length=20, 
        choices=StatusChoices.choices, 
        default=StatusChoices.AVAILABLE
    )
    region = models.CharField(max_length=50)

    def clean(self):
        super().clean()
        if self.maximum_load_capacity <= 0:
            raise ValidationError("Maximum load capacity must be greater than 0.")
        if self.odometer < 0:
            raise ValidationError("Odometer must be greater than or equal to 0.")
        if self.acquisition_cost < 0:
            raise ValidationError("Acquisition cost must be greater than or equal to 0.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name_model} ({self.registration_number})"

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(maximum_load_capacity__gt=0),
                name='vehicle_max_load_capacity_positive'
            ),
            models.CheckConstraint(
                condition=models.Q(odometer__gte=0),
                name='vehicle_odometer_non_negative'
            ),
            models.CheckConstraint(
                condition=models.Q(acquisition_cost__gte=0),
                name='vehicle_acq_cost_non_negative'
            )
        ]
