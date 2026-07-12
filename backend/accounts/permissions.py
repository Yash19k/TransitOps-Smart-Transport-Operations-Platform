from rest_framework import permissions

class IsRolePermission(permissions.BasePermission):
    role_name = None

    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role and 
            request.user.role.name == self.role_name
        )

class IsFleetManager(IsRolePermission):
    role_name = 'Fleet Manager'

class IsDispatcher(IsRolePermission):
    role_name = 'Dispatcher'

class IsSafetyOfficer(IsRolePermission):
    role_name = 'Safety Officer'

class IsFinancialAnalyst(IsRolePermission):
    role_name = 'Financial Analyst'

class IsFleetManagerOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return bool(request.user and request.user.is_authenticated)
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role and 
            request.user.role.name == 'Fleet Manager'
        )

class IsSafetyOfficerOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return bool(request.user and request.user.is_authenticated)
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role and 
            request.user.role.name == 'Safety Officer'
        )

class IsDispatcherOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return bool(request.user and request.user.is_authenticated)
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role and 
            request.user.role.name == 'Dispatcher'
        )


class IsFinancialAnalystOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return bool(request.user and request.user.is_authenticated)
        return bool(
            request.user and 
            request.user.is_authenticated and 
            request.user.role and 
            request.user.role.name == 'Financial Analyst'
        )




