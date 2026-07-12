from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from accounts.serializers import CustomTokenObtainPairSerializer

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def me(request):
    user = request.user
    if request.method == 'GET':
        return Response({
            "id": user.id,
            "email": user.email,
            "name": user.name,
            "role": user.role.name if user.role else None
        })
    
    elif request.method == 'PATCH':
        for field in ['email', 'role', 'password']:
            if field in request.data:
                return Response({"error": f"Updating field '{field}' is not allowed."}, status=400)
        
        name = request.data.get('name')
        if name is not None:
            if not name.strip():
                return Response({"name": ["Name cannot be blank."]}, status=400)
            user.name = name
            user.save()
            
        return Response({
            "id": user.id,
            "email": user.email,
            "name": user.name,
            "role": user.role.name if user.role else None
        })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def rbac_matrix(request):
    matrix = {
        "Fleet Manager": {
            "Fleet": "Manage",
            "Drivers": "View",
            "Trips": "View",
            "Maintenance": "Manage",
            "Fuel & Expenses": "View",
            "Analytics": "View"
        },
        "Dispatcher": {
            "Fleet": "View",
            "Drivers": "View",
            "Trips": "Manage",
            "Maintenance": "View",
            "Fuel & Expenses": "View",
            "Analytics": "View"
        },
        "Safety Officer": {
            "Fleet": "View",
            "Drivers": "Manage",
            "Trips": "View",
            "Maintenance": "View",
            "Fuel & Expenses": "View",
            "Analytics": "View"
        },
        "Financial Analyst": {
            "Fleet": "View",
            "Drivers": "View",
            "Trips": "View",
            "Maintenance": "View",
            "Fuel & Expenses": "Manage",
            "Analytics": "View"
        }
    }
    return Response(matrix)
