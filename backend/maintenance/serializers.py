from rest_framework import serializers
from maintenance.models import MaintenanceLog

class MaintenanceLogSerializer(serializers.ModelSerializer):
    vehicle_registration = serializers.CharField(source='vehicle.registration_number', read_only=True)
    vehicle_name = serializers.CharField(source='vehicle.name_model', read_only=True)

    class Meta:
        model = MaintenanceLog
        fields = [
            'id',
            'vehicle',
            'service_type',
            'description',
            'cost',
            'date',
            'status',
            'vehicle_registration',
            'vehicle_name'
        ]
        read_only_fields = ['status']

    def validate_cost(self, value):
        if value < 0:
            raise serializers.ValidationError("Maintenance cost must be greater than or equal to 0.")
        return value
