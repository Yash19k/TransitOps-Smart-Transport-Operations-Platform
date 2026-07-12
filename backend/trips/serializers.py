from rest_framework import serializers
from trips.models import Trip

class TripSerializer(serializers.ModelSerializer):
    vehicle_registration = serializers.CharField(source='vehicle.registration_number', read_only=True)
    vehicle_name = serializers.CharField(source='vehicle.name_model', read_only=True)
    driver_name = serializers.CharField(source='driver.name', read_only=True)

    class Meta:
        model = Trip
        fields = [
            'id',
            'trip_number',
            'source',
            'destination',
            'vehicle',
            'driver',
            'cargo_weight',
            'planned_distance',
            'actual_distance',
            'status',
            'revenue',
            'vehicle_registration',
            'vehicle_name',
            'driver_name'
        ]
        read_only_fields = ['status', 'actual_distance']

    def validate_cargo_weight(self, value):
        if value <= 0:
            raise serializers.ValidationError("Cargo weight must be greater than 0.")
        return value

    def validate_planned_distance(self, value):
        if value <= 0:
            raise serializers.ValidationError("Planned distance must be greater than 0.")
        return value

    def validate_revenue(self, value):
        if value < 0:
            raise serializers.ValidationError("Revenue must be greater than or equal to 0.")
        return value
