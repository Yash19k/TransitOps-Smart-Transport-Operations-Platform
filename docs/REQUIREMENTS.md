# TransitOps: Smart Transport Operations Platform
## Requirements Specification

TransitOps is a Smart Transport Operations Platform designed for an 8-hour hackathon project. 
The official hackathon problem statement and the provided wireframe are the **ONLY** sources of truth. Features not explicitly requested are strictly out of scope.

---

## 1. Scope Constraints & Strict Exclusions
The following features are **STRICTLY EXCLUDED** from the project:
*   **No AI/ML features** (no predictive analytics or smart suggestions).
*   **No GPS tracking** or real-time location streaming.
*   **No Maps integration** (Google Maps, Leaflet, etc.).
*   **No Route optimization** algorithms.
*   **No additional user roles** beyond the 4 specified.
*   **No additional modules** or overengineering.

---

## 2. Functional Requirements

### Authentication
*   **Secure Access**: Users must authenticate using an email and password. All screens must be protected and accessible only to authenticated users.
*   **Role-Based Access Control (RBAC)**: Access is scoped by role after login:
    *   **Fleet Manager**: Access to Fleet Registry and Maintenance logs.
    *   **Dispatcher**: Access to Dashboard and Trips management (with view access to Fleet).
    *   **Safety Officer**: Access to Drivers and Safety Profiles (with view access to Trips).
    *   **Financial Analyst**: Access to Fuel & Expenses and Analytics (with view access to Fleet).
*   **Feedback**: Proper error message handling for invalid credentials if login fails. (No account locking is implemented).

### Dashboard
*   **KPI Metrics / Counters**: Displays the following summary statistics:
    *   Active Vehicles
    *   Available Vehicles
    *   Vehicles in Maintenance
    *   Active Trips
    *   Pending Trips
    *   Drivers On Duty
    *   Fleet Utilization (%)
*   **Interactive Filters**:
    *   Vehicle Type (All, Truck, Van, Mini)
    *   Status (All, Available, On Trip, In Shop, Retired)
    *   Region (All, East, West, North, South)
*   **Recent Trips Table**: Columns for `TRIP`, `VEHICLE`, `DRIVER`, `STATUS`, and `ETA`.
*   **Vehicle Status Checklist**: Breakdown count by state.

### Vehicle Registry
*   **Fields**:
    *   Registration Number (Unique ID)
    *   Vehicle Name/Model
    *   Type (Van, Truck, Mini)
    *   Maximum Load Capacity (kg or Tons)
    *   Odometer (km)
    *   Acquisition Cost (INR)
    *   Status (Available, On Trip, In Shop, Retired)
*   **Operations**: Add Vehicle form, Search by registration number, Filter by Type and Status.

### Driver Management
*   **Fields**:
    *   Name
    *   License Number (Unique)
    *   License Category (LMV, HMV)
    *   License Expiry Date (Date)
    *   Contact Number
    *   Safety Score (%)
    *   Status (Available, On Trip, Off Duty, Suspended)
*   **Operations**: Add Driver form, Search drivers, Toggle Status, Filter by status.

### Trip Management
*   **Fields**:
    *   Trip Number (Unique ID)
    *   Source (Location)
    *   Destination (Location)
    *   Vehicle (Foreign Key to Vehicles)
    *   Driver (Foreign Key to Drivers)
    *   Cargo Weight (kg)
    *   Planned Distance (km)
    *   Status (Draft, Dispatched, Completed, Cancelled)
*   **Trip Lifecycle**:
    *   **Draft**: Created but not dispatched.
    *   **Dispatched**: Dispatched, vehicle and driver set to 'On Trip'.
    *   **Completed**: Safely delivered, vehicle and driver set to 'Available'.
    *   **Cancelled**: Cancelled before completion, vehicle and driver restored to 'Available'.
*   **Dispatch Validation**:
    *   Cargo Weight must not exceed the vehicle's Maximum Load Capacity.
    *   Driver must be 'Available' (not suspended, no expired license).
    *   Vehicle must be 'Available' (not retired, not on trip, not in shop).
*   **UI Form**: Source, Destination, Vehicle (filtered to available only), Driver (filtered to available only), Cargo Weight, Planned Distance.

### Maintenance
*   **Fields**:
    *   Vehicle
    *   Service Type (e.g. Oil Change, Engine Repair, Tyre Replace)
    *   Cost (INR)
    *   Date
    *   Status (Active, Completed)
*   **Operations**: Log Service Record form, View Service Log table.

### Fuel & Expense Management
*   **Fuel Logs**: Vehicle, Date, Liters, Fuel Cost.
*   **Other Expenses**: Trip, Vehicle, Toll, Other, Maintenance (Linked cost), Total.
*   **Calculations**: Automatically calculate Total Operational Cost as `Fuel Cost + Maintenance Cost`.

### Reports & Analytics
*   **KPI Metrics MTD**:
    *   Fuel Efficiency (Average km/l)
    *   Fleet Utilization (%)
    *   Operational Cost (INR)
    *   Vehicle ROI (%)
*   **Vehicle ROI Formula**: `ROI = (Revenue − (Maintenance + Fuel)) / Acquisition Cost`
*   **Top Costliest Vehicles**: Vehicles ranked by total operational costs.
*   **Export**: Generate and download CSV reports.

---

## 3. Separation of Requirements

### MANDATORY REQUIREMENTS
1.  **Authentication & RBAC**: Scoped views per role; invalid credentials validation.
2.  **Dashboard**: Metrics counters, recent trips list, filters for Type/Status/Region.
3.  **Vehicle Registry**: Add vehicle, unique registration number validation, status management.
4.  **Driver Management**: Add driver, license expiry monitoring, status toggle, safety profiles.
5.  **Trip Dispatcher**: Form validation (cargo weight vs capacity, available-only assignments), lifecycle status transitions.
6.  **Maintenance Logging**: Set vehicle to 'In Shop' upon active maintenance, restore status to 'Available' upon completion.
7.  **Fuel & Expense Tracking**: Log fuel refilling, log toll/misc expenses, link maintenance costs.
8.  **Calculations**: Total Operational Cost (`Fuel + Maintenance`) and Vehicle ROI (`(Revenue - Expenses) / Acquisition Cost`).
9.  **Analytics Reports**: Top costliest list, average efficiency, fleet utilization rate, CSV export.
10. **Settings**: Depot name, currency selection, distance units, RBAC permission settings.

### BONUS FEATURES
*   *Note*: There are no TransitOps-specific bonus features defined in the hackathon wireframe. The bonus elements in the excalidraw file (e.g., AI-Generated Challenge Ideas, Personalized Sustainability Recommendations, QR-Based Event Check-in, Carbon Savings Estimation, and Achievement Animations) belong to the "EcoSphere ESG Platform" template and are **STRICTLY EXCLUDED** from TransitOps.

---

## 4. UI / Screen Structure Analysis

The UI consists of a shared shell containing:
1.  **Icon Rail** (64px, dark): Primary app switcher.
2.  **Module Sidebar**: Navigation links (Dashboard, Fleet, Drivers, Trips, Maintenance, Fuel & Expenses, Analytics, Settings) showing live record badges.
3.  **Topbar**: Breadcrumbs, Search bar, notification/settings icons, user name and role badge.
4.  **Canvas Area**: Displaying one of the 9 screens listed below:

### Screen 0: Authentication (RBAC)
*   **Layout**: Centered card layout on a dark background.
*   **Header**: `TransitOps` Title and `Smart Transport Operations Platform` subtitle.
*   **Form**: Email field, Password field, Role dropdown (Fleet Manager, Dispatcher, Safety Officer, Financial Analyst).
*   **Actions**: "Remember me" checkbox, "Forgot password?" link, "Sign In" button.
*   **Error State**: Red banner showing credential validation errors.

### Screen 1: Dashboard
*   **Layout**: Persistent shell, top filters, KPI summary cards, and a split grid.
*   **Filters**: Type dropdown, Status dropdown, Region dropdown.
*   **KPI Cards**: 7 stat boxes showing Active Vehicles, Available Vehicles, In Shop, Active Trips, Pending Trips, Drivers On Duty, and Fleet Utilization.
*   **Panels**:
    *   **Recent Trips Table**: Columns `TRIP`, `VEHICLE`, `DRIVER`, `STATUS`, `ETA`.
    *   **Vehicle Status Card**: List of vehicle status counts.

### Screen 2: Vehicle Registry
*   **Layout**: Search & filter header, "+ Add Vehicle" button, main registry table.
*   **Filters**: Type dropdown, Status dropdown, Search reg. no...
*   **Table Columns**: `REG. NO. (UNIQUE)`, `NAME/MODEL`, `TYPE`, `CAPACITY`, `ODOMETER`, `ACQ. COST`, `STATUS`.
*   **Rules Banner**: `Rule: Registration No. must be unique · Retired/In Shop vehicles are hidden from Trip Dispatcher`.

### Screen 3: Drivers & Safety Profiles
*   **Layout**: Search header, "+ Add Driver" button, drivers table, and a right-hand float for Toggle Status.
*   **Table Columns**: `DRIVER`, `LICENSE NO.`, `CATEGORY`, `EXPIRY`, `CONTACT`, `SAFETY`, `STATUS`.
*   **Details**: Highlights license expiration warnings (e.g. `03/2025 EXPIRED` in red).
*   **Toggle Panel**: Multi-select or dropdown with statuses (Available, On Trip, Off Duty, Suspended) and a "TOGGLE STATUS" action button.
*   **Rules Banner**: `Rule: Expired license or Suspended status → blocked from trip assignment`.

### Screen 4: Trip Dispatcher
*   **Layout**: Horizontal tabs ("TRIP LIFECYCLE", "LIVE BOARD"), two-column grid ("CREATE TRIP" form on the left, "LIVE BOARD" feed on the right).
*   **Create Trip Form**:
    *   Dropdown fields for Source, Destination, Vehicle (Available Only), Driver (Available Only).
    *   Inputs for Cargo Weight (KG) and Planned Distance (KM).
    *   Validation labels showing Capacity details (e.g. `Vehicle Capacity: 500 kg`, `Cargo Weight: 700 kg`).
    *   Validation Error banner: `❌ Capacity exceeded by 200 kg — dispatch blocked`.
    *   Actions: "Dispatch" button (disabled when capacity exceeded), "Cancel" button.
*   **Live Board Feed**: Shows cards for active trips (`TR001`, `TR004`, `TR006`) with routes, ETAs, and status.
*   **Rules Banner**: `On Complete: odometer -> fuel log -> expenses -> Vehicle & Driver Available`.

### Screen 5: Maintenance
*   **Layout**: Two sub-panels: "LOG SERVICE RECORD" form on the left, "SERVICE LOG" table on the right.
*   **Log Form**: Dropdown for Vehicle, dropdown/text for Service Type, inputs for Cost, Date, and Status (Active/Completed). Action: "Save" button.
*   **Log Table**: Columns for `VEHICLE`, `SERVICE`, `COST`, `STATUS`.
*   **Rules Banner**: Shows status flows:
    *   `creating active record -> In Shop`
    *   `closing record (not retired) -> Available`
    *   `Note: In Shop vehicles are removed from the dispatch pool.`

### Screen 6: Fuel & Expense Management
*   **Layout**: Split page with two main tables: "FUEL LOGS" (top/left) and "OTHER EXPENSES" (bottom/right).
*   **Actions**: "+ Log Fuel" and "+ Add Expense" buttons.
*   **Fuel Logs Columns**: `VEHICLE`, `DATE`, `LITERS`, `FUEL COST`.
*   **Other Expenses Columns**: `TRIP`, `VEHICLE`, `TOLL`, `OTHER`, `MAINT. (LINKED)`, `TOTAL`.
*   **Rules Banner**: `TOTAL OPERATIONAL COST (AUTO) = FUEL + MAINTENANCE`.

### Screen 7: Reports & Analytics
*   **Layout**: "Export CSV" button, KPI row, and sub-panels.
*   **KPI Row**: Fuel Efficiency, Fleet Utilization, Operational Cost, Vehicle ROI.
*   **Panels**:
    *   ROI formula explanation box.
    *   Monthly Revenue list/chart.
    *   Top Costliest Vehicles table.

### Screen 8: Settings & RBAC
*   **Layout**: Persistent shell, "GENERAL" tab and "ROLE-BASED ACCESS (RBAC)" tab.
*   **General Settings Form**: Inputs for Depot Name, Currency (dropdown), Distance Unit (dropdown), and a "Save changes" button.
*   **RBAC Permissions Grid**: Table showing permissions for roles:
    *   Columns: `ROLE`, `FLEET`, `DRIVERS`, `TRIPS`, `FUEL/EXP.`, `ANALYTICS`.
    *   Options: `✓` (manage), `view` (read-only), `–` (no access).
    *   Action: "Save changes" button.
