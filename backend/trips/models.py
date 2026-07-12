from django.db import models
from django.core.validators import MinValueValidator
from django.core.exceptions import ValidationError

class Trip(models.Model):
    class StatusChoices(models.TextChoices):
        DRAFT = 'Draft', 'Draft'
        DISPATCHED = 'Dispatched', 'Dispatched'
        COMPLETED = 'Completed', 'Completed'
        CANCELLED = 'Cancelled', 'Cancelled'

    trip_number = models.CharField(max_length=20, unique=True)
    source = models.CharField(max_length=100)
    destination = models.CharField(max_length=100)
    vehicle = models.ForeignKey('fleet.Vehicle', on_delete=models.PROTECT)
    driver = models.ForeignKey('drivers.Driver', on_delete=models.PROTECT)
    cargo_weight = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        validators=[MinValueValidator(0.01, message="Cargo weight must be greater than 0.")]
    )
    planned_distance = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        validators=[MinValueValidator(0.01, message="Planned distance must be greater than 0.")]
    )
    actual_distance = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(0.0, message="Actual distance cannot be negative.")]
    )
    status = models.CharField(
        max_length=20, 
        choices=StatusChoices.choices, 
        default=StatusChoices.DRAFT
    )
    revenue = models.DecimalField(
        max_digits=12, 
        decimal_places=2, 
        default=0.00,
        validators=[MinValueValidator(0.0, message="Revenue must be greater than or equal to 0.")]
    )

    def clean(self):
        super().clean()
        if self.cargo_weight <= 0:
            raise ValidationError("Cargo weight must be greater than 0.")
        if self.planned_distance <= 0:
            raise ValidationError("Planned distance must be greater than 0.")
        if self.revenue < 0:
            raise ValidationError("Revenue must be greater than or equal to 0.")
        if self.actual_distance is not None and self.actual_distance < 0:
            raise ValidationError("Actual distance cannot be negative.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Trip {self.trip_number}: {self.source} -> {self.destination}"

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(cargo_weight__gt=0),
                name='trip_cargo_weight_positive'
            ),
            models.CheckConstraint(
                condition=models.Q(planned_distance__gt=0),
                name='trip_planned_distance_positive'
            ),
            models.CheckConstraint(
                condition=models.Q(revenue__gte=0),
                name='trip_revenue_non_negative'
            ),
            models.CheckConstraint(
                condition=models.Q(actual_distance__isnull=True) | models.Q(actual_distance__gte=0),
                name='trip_actual_distance_non_negative'
            )
        ]
