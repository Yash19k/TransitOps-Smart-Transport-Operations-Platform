from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.core.exceptions import ValidationError

class Driver(models.Model):
    class StatusChoices(models.TextChoices):
        AVAILABLE = 'Available', 'Available'
        ON_TRIP = 'On Trip', 'On Trip'
        OFF_DUTY = 'Off Duty', 'Off Duty'
        SUSPENDED = 'Suspended', 'Suspended'

    name = models.CharField(max_length=100)
    license_number = models.CharField(max_length=50, unique=True)
    license_category = models.CharField(max_length=20)
    license_expiry_date = models.DateField()
    contact_number = models.CharField(max_length=20)
    safety_score = models.DecimalField(
        max_digits=5, 
        decimal_places=2,
        validators=[
            MinValueValidator(0.0, message="Safety score cannot be less than 0."),
            MaxValueValidator(100.0, message="Safety score cannot exceed 100.")
        ]
    )
    status = models.CharField(
        max_length=20, 
        choices=StatusChoices.choices, 
        default=StatusChoices.AVAILABLE
    )

    def clean(self):
        super().clean()
        if self.safety_score < 0 or self.safety_score > 100:
            raise ValidationError("Safety score must be between 0 and 100.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.license_number})"

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(safety_score__gte=0) & models.Q(safety_score__lte=100),
                name='driver_safety_score_range'
            )
        ]
