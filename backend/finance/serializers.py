from rest_framework import serializers
from finance.models import FuelLog, Expense

class FuelLogSerializer(serializers.ModelSerializer):
    vehicle_registration = serializers.CharField(source='vehicle.registration_number', read_only=True)
    vehicle_name = serializers.CharField(source='vehicle.name_model', read_only=True)

    class Meta:
        model = FuelLog
        fields = [
            'id',
            'vehicle',
            'liters',
            'cost',
            'date',
            'vehicle_registration',
            'vehicle_name'
        ]

    def validate_liters(self, value):
        if value <= 0:
            raise serializers.ValidationError("Liters must be greater than 0.")
        return value

    def validate_cost(self, value):
        if value < 0:
            raise serializers.ValidationError("Fuel cost must be greater than or equal to 0.")
        return value

class ExpenseSerializer(serializers.ModelSerializer):
    vehicle_registration = serializers.CharField(source='vehicle.registration_number', read_only=True)
    vehicle_name = serializers.CharField(source='vehicle.name_model', read_only=True)

    class Meta:
        model = Expense
        fields = [
            'id',
            'vehicle',
            'expense_type',
            'amount',
            'date',
            'vehicle_registration',
            'vehicle_name'
        ]

    def validate_amount(self, value):
        if value < 0:
            raise serializers.ValidationError("Expense amount must be greater than or equal to 0.")
        return value
