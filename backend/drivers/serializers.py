import datetime
from rest_framework import serializers
from drivers.models import Driver

class DriverSerializer(serializers.ModelSerializer):
    license_valid = serializers.SerializerMethodField()

    class Meta:
        model = Driver
        fields = [
            'id',
            'name',
            'license_number',
            'license_category',
            'license_expiry_date',
            'contact_number',
            'safety_score',
            'status',
            'license_valid'
        ]
        read_only_fields = ['license_valid']

    def get_license_valid(self, obj):
        if obj.license_expiry_date:
            # Compares with current date
            return obj.license_expiry_date >= datetime.date.today()
        return False

    def validate_safety_score(self, value):
        if value < 0 or value > 100:
            raise serializers.ValidationError("Safety score must be between 0 and 100.")
        return value
