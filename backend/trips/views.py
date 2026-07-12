from rest_framework.viewsets import ModelViewSet
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status
from django.core.exceptions import ValidationError
from accounts.permissions import IsDispatcherOrReadOnly
from trips.models import Trip
from trips.serializers import TripSerializer
from trips import services

class TripViewSet(ModelViewSet):
    queryset = Trip.objects.all()
    serializer_class = TripSerializer
    permission_classes = [IsDispatcherOrReadOnly]
    http_method_names = ['get', 'post', 'patch', 'put', 'head', 'options'] # Excludes delete

    @action(detail=True, methods=['post'], url_path='dispatch')
    def dispatch_action(self, request, pk=None):
        try:
            services.dispatch_trip(pk)
            return Response({"status": "Trip dispatched successfully."})
        except ValidationError as e:
            return Response({"error": e.message if hasattr(e, 'message') else str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        final_odometer = request.data.get('final_odometer')
        fuel_consumed = request.data.get('fuel_consumed')

        if final_odometer is None or fuel_consumed is None:
            return Response({"error": "final_odometer and fuel_consumed are required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            services.complete_trip(pk, float(final_odometer), float(fuel_consumed))
            return Response({"status": "Trip completed successfully."})
        except ValidationError as e:
            return Response({"error": e.message if hasattr(e, 'message') else str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        try:
            services.cancel_trip(pk)
            return Response({"status": "Trip cancelled successfully."})
        except ValidationError as e:
            return Response({"error": e.message if hasattr(e, 'message') else str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
