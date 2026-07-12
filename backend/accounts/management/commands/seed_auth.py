from django.core.management.base import BaseCommand
from accounts.models import Role, User

class Command(BaseCommand):
    help = 'Idempotently seeds roles and demo users for TransitOps.'

    def handle(self, *args, **options):
        # 1. Seed Roles
        role_names = [
            'Fleet Manager',
            'Dispatcher',
            'Safety Officer',
            'Financial Analyst'
        ]
        roles = {}
        for name in role_names:
            role, created = Role.objects.get_or_create(name=name)
            roles[name] = role
            if created:
                self.stdout.write(self.style.SUCCESS(f"Created role: {name}"))

        # 2. Seed Demo Users
        demo_users = [
            {
                'email': 'manager@transitops.in',
                'name': 'Demo Manager',
                'role': roles['Fleet Manager']
            },
            {
                'email': 'dispatcher@transitops.in',
                'name': 'Demo Dispatcher',
                'role': roles['Dispatcher']
            },
            {
                'email': 'safety@transitops.in',
                'name': 'Demo Safety',
                'role': roles['Safety Officer']
            },
            {
                'email': 'finance@transitops.in',
                'name': 'Demo Finance',
                'role': roles['Financial Analyst']
            }
        ]

        dev_password = 'password123'

        self.stdout.write(self.style.MIGRATE_HEADING("\nSeeding demo users:"))
        for udata in demo_users:
            user, created = User.objects.get_or_create(
                email=udata['email'],
                defaults={
                    'name': udata['name'],
                    'role': udata['role']
                }
            )
            if created:
                user.set_password(dev_password)
                user.save()
                self.stdout.write(f"  Created user: {user.email} | Role: {user.role.name}")
            else:
                # Update role and name to make it idempotent
                user.name = udata['name']
                user.role = udata['role']
                # Reset password to ensure dev password is consistent
                user.set_password(dev_password)
                user.save()
                self.stdout.write(f"  Verified user: {user.email} | Role: {user.role.name}")

        self.stdout.write(self.style.SUCCESS("\nAuth seeding completed successfully!"))
