from rest_framework import serializers
from fleet.models import Vehicle

class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = [
            'id',
            'registration_number',
            'name_model',
            'type',
            'maximum_load_capacity',
            'odometer',
            'acquisition_cost',
            'status',
            'region'
        ]

    def validate_maximum_load_capacity(self, value):
        if value <= 0:
            raise serializers.ValidationError("Maximum load capacity must be greater than 0.")
        return value

    def validate_odometer(self, value):
        if value < 0:
            raise serializers.ValidationError("Odometer must be greater than or equal to 0.")
        return value

    def validate_acquisition_cost(self, value):
        if value < 0:
            raise serializers.ValidationError("Acquisition cost must be greater than or equal to 0.")
        return value
