import datetime
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet
from accounts.permissions import IsSafetyOfficerOrReadOnly
from drivers.models import Driver
from drivers.serializers import DriverSerializer
from django.db.models import Q

class DriverViewSet(ModelViewSet):
    queryset = Driver.objects.all()
    serializer_class = DriverSerializer
    permission_classes = [IsSafetyOfficerOrReadOnly]

    def get_queryset(self):
        queryset = super().get_queryset()

        # Query parameters filtering
        status = self.request.query_params.get('status')
        license_category = self.request.query_params.get('license_category')
        search_query = self.request.query_params.get('search') or self.request.query_params.get('q')

        if status and status != 'All':
            queryset = queryset.filter(status=status)
        if license_category and license_category != 'All':
            queryset = queryset.filter(license_category=license_category)
        if search_query:
            queryset = queryset.filter(
                Q(name__icontains=search_query) | 
                Q(license_number__icontains=search_query)
            )

        return queryset

    @action(detail=False, methods=['get'])
    def available(self, request):
        today = datetime.date.today()
        drivers = Driver.objects.filter(
            status=Driver.StatusChoices.AVAILABLE,
            license_expiry_date__gte=today
        )
        data = drivers.values('id', 'name', 'license_number', 'license_category', 'license_expiry_date', 'safety_score')
        return Response(data)
