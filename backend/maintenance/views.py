from rest_framework.viewsets import ModelViewSet
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status
from django.core.exceptions import ValidationError
from accounts.permissions import IsFleetManagerOrReadOnly
from maintenance.models import MaintenanceLog
from maintenance.serializers import MaintenanceLogSerializer
from maintenance import services

class MaintenanceViewSet(ModelViewSet):
    queryset = MaintenanceLog.objects.all()
    serializer_class = MaintenanceLogSerializer
    permission_classes = [IsFleetManagerOrReadOnly]
    http_method_names = ['get', 'post', 'head', 'options'] # Excludes delete, put, patch

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            log = services.create_maintenance_log(
                vehicle_id=serializer.validated_data['vehicle'].id,
                service_type=serializer.validated_data['service_type'],
                description=serializer.validated_data.get('description', ''),
                cost=serializer.validated_data['cost'],
                date=serializer.validated_data['date']
            )
            out_serializer = self.get_serializer(log)
            return Response(out_serializer.data, status=status.HTTP_201_CREATED)
        except ValidationError as e:
            return Response({"error": e.message if hasattr(e, 'message') else str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'], url_path='close')
    def close_action(self, request, pk=None):
        try:
            services.close_maintenance_log(pk)
            return Response({"status": "Maintenance log closed successfully."})
        except ValidationError as e:
            return Response({"error": e.message if hasattr(e, 'message') else str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
