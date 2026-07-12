from django.db import models
from django.core.validators import MinValueValidator
from django.core.exceptions import ValidationError

class MaintenanceLog(models.Model):
    class StatusChoices(models.TextChoices):
        ACTIVE = 'Active', 'Active'
        COMPLETED = 'Completed', 'Completed'

    vehicle = models.ForeignKey('fleet.Vehicle', on_delete=models.PROTECT)
    service_type = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    cost = models.DecimalField(
        max_digits=12, 
        decimal_places=2,
        validators=[MinValueValidator(0.0, message="Maintenance cost cannot be negative.")]
    )
    date = models.DateField()
    status = models.CharField(
        max_length=20, 
        choices=StatusChoices.choices, 
        default=StatusChoices.ACTIVE
    )

    def clean(self):
        super().clean()
        if self.cost < 0:
            raise ValidationError("Maintenance cost must be greater than or equal to 0.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.service_type} on {self.vehicle.name_model} ({self.date})"

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(cost__gte=0),
                name='maintenance_cost_non_negative'
            )
        ]
