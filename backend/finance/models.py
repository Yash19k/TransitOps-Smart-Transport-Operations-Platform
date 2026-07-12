from django.db import models
from django.core.validators import MinValueValidator
from django.core.exceptions import ValidationError

class FuelLog(models.Model):
    vehicle = models.ForeignKey('fleet.Vehicle', on_delete=models.PROTECT)
    liters = models.DecimalField(
        max_digits=8, 
        decimal_places=2,
        validators=[MinValueValidator(0.01, message="Liters must be greater than 0.")]
    )
    cost = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        validators=[MinValueValidator(0.0, message="Fuel cost cannot be negative.")]
    )
    date = models.DateField()

    def clean(self):
        super().clean()
        if self.liters <= 0:
            raise ValidationError("Liters must be greater than 0.")
        if self.cost < 0:
            raise ValidationError("Fuel cost must be greater than or equal to 0.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.liters}L filled for {self.vehicle.name_model} on {self.date}"

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(liters__gt=0),
                name='fuel_liters_positive'
            ),
            models.CheckConstraint(
                condition=models.Q(cost__gte=0),
                name='fuel_cost_non_negative'
            )
        ]


class Expense(models.Model):
    class ExpenseType(models.TextChoices):
        TOLL = 'Toll', 'Toll'
        MAINTENANCE = 'Maintenance', 'Maintenance'
        OTHER = 'Other', 'Other'

    vehicle = models.ForeignKey('fleet.Vehicle', on_delete=models.PROTECT)
    expense_type = models.CharField(max_length=20, choices=ExpenseType.choices)
    amount = models.DecimalField(
        max_digits=12, 
        decimal_places=2,
        validators=[MinValueValidator(0.0, message="Expense amount cannot be negative.")]
    )
    date = models.DateField()

    def clean(self):
        super().clean()
        if self.amount < 0:
            raise ValidationError("Expense amount must be greater than or equal to 0.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.expense_type} expense of {self.amount} for {self.vehicle.name_model}"

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(amount__gte=0),
                name='expense_amount_non_negative'
            )
        ]
