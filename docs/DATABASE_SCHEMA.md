# TransitOps: Smart Transport Operations Platform
## Database Schema Design

The TransitOps database schema is designed based on the 8 domain entities specified in the hackathon problem statement. No additional domain entities have been created. 

---

## 1. Entity Definitions & Schemas

### 1. Roles
*   **Description**: Stores the roles available in the system. Permission checks are handled dynamically inside Django application logic rather than in the database table itself.
*   **Fields**:
    *   `id`: `INTEGER` (Primary Key, Auto-increment)
    *   `name`: `VARCHAR(50)` (Unique, Not Null) - values: `'Fleet Manager'`, `'Dispatcher'`, `'Safety Officer'`, `'Financial Analyst'`
*   **Constraints**:
    *   `UNIQUE (name)`

### 2. Users
*   **Description**: Registered users of the TransitOps platform.
*   **Fields**:
    *   `id`: `INTEGER` (Primary Key, Auto-increment)
    *   `email`: `VARCHAR(100)` (Unique, Not Null)
    *   `password_hash`: `VARCHAR(255)` (Not Null)
    *   `name`: `VARCHAR(100)` (Not Null)
    *   `role_id`: `INTEGER` (Foreign Key referencing `Roles(id)`, Not Null)
*   **Relationships**:
    *   Many-to-One with `Roles` (`Users.role_id -> Roles.id`)

### 3. Vehicles
*   **Description**: Fleet vehicles registered on the platform.
*   **Fields**:
    *   `id`: `INTEGER` (Primary Key, Auto-increment)
    *   `registration_number`: `VARCHAR(20)` (Unique, Not Null) - e.g. `'GJ01AB4521'`
    *   `name_model`: `VARCHAR(100)` (Not Null) - e.g. `'VAN-05'`
    *   `type`: `VARCHAR(20)` (Not Null) - values: `'Van'`, `'Truck'`, `'Mini'`
    *   `maximum_load_capacity`: `DECIMAL(10,2)` (Not Null) - capacity in kg
    *   `odometer`: `DECIMAL(12,2)` (Not Null) - odometer reading in km
    *   `acquisition_cost`: `DECIMAL(14,2)` (Not Null) - acquisition cost in INR
    *   `status`: `VARCHAR(20)` (Not Null) - values: `'Available'`, `'On Trip'`, `'In Shop'`, `'Retired'`
    *   `region`: `VARCHAR(50)` (Not Null) - values: `'East'`, `'West'`, `'North'`, `'South'` *(Added for dashboard filtering)*
*   **Constraints**:
    *   `UNIQUE (registration_number)`
    *   `CHECK (status IN ('Available', 'On Trip', 'In Shop', 'Retired'))`
    *   `CHECK (type IN ('Van', 'Truck', 'Mini'))`

### 4. Drivers
*   **Description**: Staff drivers employed in operations.
*   **Fields**:
    *   `id`: `INTEGER` (Primary Key, Auto-increment)
    *   `name`: `VARCHAR(100)` (Not Null)
    *   `license_number`: `VARCHAR(50)` (Unique, Not Null)
    *   `license_category`: `VARCHAR(10)` (Not Null) - e.g., `'LMV'`, `'HMV'`
    *   `license_expiry_date`: `DATE` (Not Null)
    *   `contact_number`: `VARCHAR(20)` (Not Null)
    *   `safety_score`: `DECIMAL(5,2)` (Not Null) - safety score percentage (e.g. 96.00)
    *   `status`: `VARCHAR(20)` (Not Null) - values: `'Available'`, `'On Trip'`, `'Off Duty'`, `'Suspended'`
*   **Constraints**:
    *   `UNIQUE (license_number)`
    *   `CHECK (status IN ('Available', 'On Trip', 'Off Duty', 'Suspended'))`

### 5. Trips
*   **Description**: Transport trips logged in the system.
*   **Fields**:
    *   `id`: `INTEGER` (Primary Key, Auto-increment)
    *   `trip_number`: `VARCHAR(20)` (Unique, Not Null) - e.g. `'TR001'`
    *   `source`: `VARCHAR(100)` (Not Null)
    *   `destination`: `VARCHAR(100)` (Not Null)
    *   `vehicle_id`: `INTEGER` (Foreign Key referencing `Vehicles(id)`, Not Null)
    *   `driver_id`: `INTEGER` (Foreign Key referencing `Drivers(id)`, Not Null)
    *   `cargo_weight`: `DECIMAL(10,2)` (Not Null) - weight in kg
    *   `planned_distance`: `DECIMAL(10,2)` (Not Null) - distance in km
    *   `eta_minutes`: `INTEGER` (Nullable) - ETA in minutes
    *   `status`: `VARCHAR(20)` (Not Null) - values: `'Draft'`, `'Dispatched'`, `'Completed'`, `'Cancelled'`
    *   `revenue`: `DECIMAL(12,2)` (Default 0.00, Not Null) *(Added for Vehicle ROI calculation)*
    *   `created_at`: `DATETIME` (Not Null)
    *   `completed_at`: `DATETIME` (Nullable)
*   **Constraints**:
    *   `UNIQUE (trip_number)`
    *   `CHECK (status IN ('Draft', 'Dispatched', 'Completed', 'Cancelled'))`
*   **Relationships**:
    *   Many-to-One with `Vehicles` (`Trips.vehicle_id -> Vehicles.id`)
    *   Many-to-One with `Drivers` (`Trips.driver_id -> Drivers.id`)

### 6. Maintenance Logs
*   **Description**: Records of service actions on vehicles.
*   **Fields**:
    *   `id`: `INTEGER` (Primary Key, Auto-increment)
    *   `vehicle_id`: `INTEGER` (Foreign Key referencing `Vehicles(id)`, Not Null)
    *   `service_type`: `VARCHAR(100)` (Not Null) - e.g. `'Oil Change'`, `'Engine Repair'`, `'Tyre Replace'`
    *   `cost`: `DECIMAL(12,2)` (Not Null) - cost in INR
    *   `date`: `DATE` (Not Null)
    *   `status`: `VARCHAR(20)` (Not Null) - values: `'Active'`, `'Completed'`
*   **Constraints**:
    *   `CHECK (status IN ('Active', 'Completed'))`
*   **Relationships**:
    *   Many-to-One with `Vehicles` (`MaintenanceLogs.vehicle_id -> Vehicles.id`)

### 7. Fuel Logs
*   **Description**: Fuel fill-up transactions.
*   **Fields**:
    *   `id`: `INTEGER` (Primary Key, Auto-increment)
    *   `vehicle_id`: `INTEGER` (Foreign Key referencing `Vehicles(id)`, Not Null)
    *   `date`: `DATE` (Not Null)
    *   `liters`: `DECIMAL(8,2)` (Not Null)
    *   `cost`: `DECIMAL(10,2)` (Not Null) - cost in INR
*   **Relationships**:
    *   Many-to-One with `Vehicles` (`FuelLogs.vehicle_id -> Vehicles.id`)

### 8. Expenses
*   **Description**: Operating expenses associated with trips or general vehicle activities.
*   **Fields**:
    *   `id`: `INTEGER` (Primary Key, Auto-increment)
    *   `trip_id`: `INTEGER` (Foreign Key referencing `Trips(id)`, Nullable)
    *   `vehicle_id`: `INTEGER` (Foreign Key referencing `Vehicles(id)`, Not Null)
    *   `toll`: `DECIMAL(10,2)` (Default 0.00, Not Null)
    *   `other`: `DECIMAL(10,2)` (Default 0.00, Not Null)
    *   `maintenance_log_id`: `INTEGER` (Foreign Key referencing `MaintenanceLogs(id)`, Nullable) *(Added to link maintenance cost)*
    *   `total`: `DECIMAL(12,2)` (Not Null) - Calculated as `toll + other + (linked maintenance log cost)`
    *   `date`: `DATE` (Not Null)
*   **Relationships**:
    *   Many-to-One with `Trips` (`Expenses.trip_id -> Trips.id`)
    *   Many-to-One with `Vehicles` (`Expenses.vehicle_id -> Vehicles.id`)
    *   Many-to-One with `MaintenanceLogs` (`Expenses.maintenance_log_id -> MaintenanceLogs.id`)

---

## 2. Justification for Additional Fields

To comply with the rule of "not silently inventing fields," the following fields are added only because mandatory wireframe displays or business logic cannot otherwise be performed:

1.  **`revenue` in `Trips` table**:
    *   *Reason*: Required to calculate **Vehicle ROI** on Screen 7. The official formula is:
        `ROI = (Revenue − (Maintenance + Fuel)) / Acquisition Cost`.
        Without a `revenue` field stored per trip (or per vehicle), the system has no mechanism to capture or aggregate revenue, rendering this mandatory calculation impossible.
2.  **`region` in `Vehicles` table**:
    *   *Reason*: Required to support the **Region Filter** (All, East, West, North, South) on the Dashboard, which scopes fleet utilization and metrics by region.
3.  **`maintenance_log_id` in `Expenses` table**:
    *   *Reason*: Required to support the **Other Expenses** table on Screen 6, which explicitly features a `MAINT. (LINKED)` column linking service costs to trip expenses.
