import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import tripService from '../api/tripService';

export default function TripManagement() {
  const { user, logout } = useAuth();
  
  // Data State
  const [trips, setTrips] = useState([]);
  const [availableVehicles, setAvailableVehicles] = useState([]);
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State - Create Trip
  const [tripNo, setTripNo] = useState('');
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [cargoWeight, setCargoWeight] = useState('');
  const [plannedDistance, setPlannedDistance] = useState('');
  const [revenue, setRevenue] = useState('');
  const [formErrors, setFormErrors] = useState({});

  // Complete Trip Dialog State
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completingTripId, setCompletingTripId] = useState(null);
  const [completingVehicleOdo, setCompletingVehicleOdo] = useState(0);
  const [finalOdo, setFinalOdo] = useState('');
  const [fuelConsumed, setFuelConsumed] = useState('');
  const [completeErrors, setCompleteErrors] = useState({});

  const isDispatcher = user?.role === 'Dispatcher';

  // Find selected vehicle/driver details for preview cards
  const selectedVehicleObj = availableVehicles.find((v) => v.id === parseInt(selectedVehicleId));
  const selectedDriverObj = availableDrivers.find((d) => d.id === parseInt(selectedDriverId));

  // Cargo Weight vs Vehicle Capacity warning check
  const capacityWarning =
    selectedVehicleObj &&
    cargoWeight &&
    parseFloat(cargoWeight) > parseFloat(selectedVehicleObj.maximum_load_capacity);

  const navItems = [
    { name: 'Dashboard', active: false, icon: '📊', path: '/dashboard' },
    { name: 'Fleet', active: false, icon: '🚚', path: '/fleet' },
    { name: 'Drivers', active: false, icon: '👤', path: '/drivers' },
    { name: 'Trips', active: true, icon: '✈️', path: '/trips' },
    { name: 'Maintenance', active: false, icon: '🔧', path: '/maintenance' },
    { name: 'Fuel & Expenses', active: false, icon: '💳', path: '/finance' },
    { name: 'Analytics', active: false, icon: '📈', path: '/analytics' },
    { name: 'Settings', active: false, icon: '⚙️', path: '/settings' },
  ];

  const refreshData = async () => {
    setLoading(true);
    setError('');
    try {
      const [tripsData, vData, dData] = await Promise.all([
        tripService.list(),
        tripService.getAvailableVehicles(),
        tripService.getAvailableDrivers(),
      ]);
      setTrips(tripsData);
      setAvailableVehicles(vData);
      setAvailableDrivers(dData);
    } catch (err) {
      console.error(err);
      setError('Failed to load trip management workspace.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleCreateTrip = async (e) => {
    e.preventDefault();
    setFormErrors({});

    const payload = {
      trip_number: tripNo,
      source,
      destination,
      vehicle: parseInt(selectedVehicleId),
      driver: parseInt(selectedDriverId),
      cargo_weight: parseFloat(cargoWeight),
      planned_distance: parseFloat(plannedDistance),
      revenue: parseFloat(revenue || 0),
    };

    try {
      await tripService.create(payload);
      // Reset Create Form
      setTripNo('');
      setSource('');
      setDestination('');
      setSelectedVehicleId('');
      setSelectedDriverId('');
      setCargoWeight('');
      setPlannedDistance('');
      setRevenue('');
      refreshData();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        setFormErrors(err.response.data);
      } else {
        alert('An unexpected error occurred during creation.');
      }
    }
  };

  const handleDispatch = async (id) => {
    try {
      await tripService.dispatch(id);
      refreshData();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.error || 'Dispatch rejected by backend business rules.';
      alert(`Dispatch Error: ${errMsg}`);
    }
  };

  const handleOpenComplete = (trip) => {
    setCompletingTripId(trip.id);
    setCompletingVehicleOdo(parseFloat(trip.vehicle_odometer || 0)); // We can fall back to 0
    // Try to get vehicle's current odometer from available list if available, or fetch it
    const vObj = availableVehicles.find((v) => v.registration_number === trip.vehicle_registration);
    if (vObj) {
      setCompletingVehicleOdo(parseFloat(vObj.odometer));
    }
    setFinalOdo('');
    setFuelConsumed('');
    setCompleteErrors({});
    setShowCompleteModal(true);
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    setCompleteErrors({});

    const odoVal = parseFloat(finalOdo);
    const fuelVal = parseFloat(fuelConsumed);

    if (odoVal < completingVehicleOdo) {
      setCompleteErrors({ final_odometer: [`Final odometer cannot be less than current (${completingVehicleOdo} km).`] });
      return;
    }
    if (fuelVal <= 0) {
      setCompleteErrors({ fuel_consumed: ['Fuel consumed must be greater than 0.'] });
      return;
    }

    try {
      await tripService.complete(completingTripId, odoVal, fuelVal);
      setShowCompleteModal(false);
      refreshData();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        setCompleteErrors(err.response.data);
      } else {
        alert('Completion failed due to unexpected backend rules.');
      }
    }
  };

  const handleCancel = async (id) => {
    if (confirm('Are you sure you want to cancel this trip?')) {
      try {
        await tripService.cancel(id);
        refreshData();
      } catch (err) {
        console.error(err);
        const errMsg = err.response?.data?.error || 'Cancellation rejected.';
        alert(`Cancellation Error: ${errMsg}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between hidden md:flex">
        <div className="p-6">
          <div className="flex items-center space-x-2 mb-8">
            <span className="text-2xl font-bold tracking-tight text-emerald-400">TransitOps</span>
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <a
                href={item.path}
                key={item.name}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  item.active
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </a>
            ))}
          </nav>
        </div>
        <div className="p-6 border-t border-slate-800 space-y-4">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center font-bold text-emerald-400 border border-slate-700">
              {user?.name?.[0] || 'U'}
            </div>
            <div className="truncate">
              <p className="text-sm font-bold truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-6 md:px-8">
          <div className="flex items-center space-x-4 flex-1 max-w-md">
            <span className="text-slate-500">🔍</span>
            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent border-none text-sm focus:outline-none w-full placeholder-slate-500"
              disabled
            />
          </div>
          <div className="flex items-center space-x-4 md:hidden">
            <button
              onClick={logout}
              className="text-xs font-bold text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg bg-red-500/10"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Workspace Grid */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Trip Dispatcher</h2>
            <p className="text-slate-400 text-sm mt-1">Create, validate, dispatch and complete operational trips</p>
          </div>

          {error && (
            <div className="bg-red-950/40 border border-red-500/30 text-red-200 p-6 rounded-2xl text-center space-y-3">
              <p className="text-sm font-semibold">{error}</p>
              <button
                onClick={refreshData}
                className="bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs px-4 py-2 rounded-xl font-bold border border-red-500/30 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {loading && trips.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-400"></div>
              <p className="text-slate-400 text-sm">Loading Dispatcher Workspace...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
              {/* Left Column: Create Trip */}
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
                <div>
                  <h3 className="text-lg font-bold">Create Trip</h3>
                  <p className="text-xs text-slate-400 mt-1">Submit new trips (Will initially save as Draft)</p>
                </div>

                {isDispatcher ? (
                  <form onSubmit={handleCreateTrip} className="space-y-4 text-xs font-semibold">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 mb-1">Trip Number *</label>
                        <input
                          type="text"
                          value={tripNo}
                          onChange={(e) => setTripNo(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-350 outline-none"
                          required
                        />
                        {formErrors.trip_number && (
                          <span className="text-red-400 text-[10px] mt-1 block">{formErrors.trip_number[0]}</span>
                        )}
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Revenue (INR)</label>
                        <input
                          type="number"
                          value={revenue}
                          onChange={(e) => setRevenue(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-855 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-350 outline-none"
                        />
                        {formErrors.revenue && (
                          <span className="text-red-400 text-[10px] mt-1 block">{formErrors.revenue[0]}</span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 mb-1">Source *</label>
                        <input
                          type="text"
                          value={source}
                          onChange={(e) => setSource(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-350 outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Destination *</label>
                        <input
                          type="text"
                          value={destination}
                          onChange={(e) => setDestination(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-350 outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1">Vehicle Assignment *</label>
                      <select
                        value={selectedVehicleId}
                        onChange={(e) => setSelectedVehicleId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-350 outline-none cursor-pointer"
                        required
                      >
                        <option value="">Select Available Vehicle...</option>
                        {availableVehicles.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name_model} ({v.registration_number})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Selected Vehicle Specs Card */}
                    {selectedVehicleObj && (
                      <div className="bg-slate-950 border border-slate-850/50 rounded-xl p-3.5 space-y-1 text-slate-400 text-[11px]">
                        <p className="text-slate-300 font-bold">Vehicle Info:</p>
                        <p>Model: <span className="text-slate-200 font-medium">{selectedVehicleObj.name_model}</span></p>
                        <p>Max capacity: <span className="text-slate-200 font-medium">{selectedVehicleObj.maximum_load_capacity} kg</span></p>
                        <p>Current Odometer: <span className="text-slate-200 font-medium">{selectedVehicleObj.odometer} km</span></p>
                      </div>
                    )}

                    <div>
                      <label className="block text-slate-400 mb-1">Driver Assignment *</label>
                      <select
                        value={selectedDriverId}
                        onChange={(e) => setSelectedDriverId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-350 outline-none cursor-pointer"
                        required
                      >
                        <option value="">Select Available Driver...</option>
                        {availableDrivers.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} (Safety: {d.safety_score}%)
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Selected Driver Specs Card */}
                    {selectedDriverObj && (
                      <div className="bg-slate-950 border border-slate-850/50 rounded-xl p-3.5 space-y-1 text-slate-400 text-[11px]">
                        <p className="text-slate-300 font-bold">Driver Info:</p>
                        <p>License: <span className="text-slate-200 font-medium">{selectedDriverObj.license_number} ({selectedDriverObj.license_category})</span></p>
                        <p>Expiry: <span className="text-slate-200 font-medium">{selectedDriverObj.license_expiry_date}</span></p>
                        <p>Safety Rating: <span className="text-emerald-405 font-bold">{selectedDriverObj.safety_score}%</span></p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 mb-1">Cargo Weight (kg) *</label>
                        <input
                          type="number"
                          value={cargoWeight}
                          onChange={(e) => setCargoWeight(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-350 outline-none"
                          required
                        />
                        {formErrors.cargo_weight && (
                          <span className="text-red-400 text-[10px] mt-1 block">{formErrors.cargo_weight[0]}</span>
                        )}
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Distance (km) *</label>
                        <input
                          type="number"
                          value={plannedDistance}
                          onChange={(e) => setPlannedDistance(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-350 outline-none"
                          required
                        />
                        {formErrors.planned_distance && (
                          <span className="text-red-400 text-[10px] mt-1 block">{formErrors.planned_distance[0]}</span>
                        )}
                      </div>
                    </div>

                    {/* Warning message if cargo weight exceeds capacity */}
                    {capacityWarning && (
                      <div className="bg-amber-950/40 border border-amber-500/30 text-amber-400 p-3 rounded-xl text-[11px] leading-relaxed">
                        ⚠️ <span className="font-bold">Warning:</span> Cargo weight exceeds selected vehicle's load capacity limit!
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 py-3 rounded-xl transition font-bold text-xs cursor-pointer shadow-lg shadow-emerald-500/10 mt-4"
                    >
                      Create Draft Trip
                    </button>
                  </form>
                ) : (
                  <div className="text-slate-500 text-center text-xs py-10">
                    Dispatcher credentials are required to create trips or change statuses.
                  </div>
                )}
              </div>

              {/* Right Columns: Live Board Feed */}
              <div className="xl:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
                <div>
                  <h3 className="text-lg font-bold">Live Board</h3>
                  <p className="text-xs text-slate-400 mt-1">Live overview and actions for transport tasks</p>
                </div>

                {trips.length === 0 ? (
                  <div className="py-20 text-center text-slate-500 text-sm">
                    No active transport trips found.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {trips.map((t) => (
                      <div
                        key={t.id}
                        className="bg-slate-950 border border-slate-850 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center space-x-3">
                            <span className="text-emerald-450 font-bold text-sm">{t.trip_number}</span>
                            <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              t.status === 'Draft' ? 'bg-slate-850 text-slate-400 border border-slate-800' :
                              t.status === 'Dispatched' ? 'bg-blue-950 text-blue-300 border border-blue-500/20' :
                              t.status === 'Completed' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/20' :
                              'bg-red-950 text-red-300 border border-red-500/20'
                            }`}>
                              {t.status}
                            </span>
                          </div>
                          
                          <div className="text-xs space-y-1 text-slate-400">
                            <p className="text-slate-200 font-semibold">{t.source} ➔ {t.destination}</p>
                            <p>Vehicle: <span className="text-slate-300">{t.vehicle_name} ({t.vehicle_registration})</span></p>
                            <p>Driver: <span className="text-slate-300">{t.driver_name}</span></p>
                            <p>Cargo Weight: <span className="text-slate-300">{parseFloat(t.cargo_weight).toLocaleString()} kg</span> | Distance: <span className="text-slate-300">{parseFloat(t.planned_distance).toLocaleString()} km</span></p>
                          </div>
                        </div>

                        {/* Trip Lifecycle Controls */}
                        {isDispatcher && (
                          <div className="flex flex-wrap md:flex-nowrap gap-2 items-center self-end md:self-center">
                            {t.status === 'Draft' && (
                              <>
                                <button
                                  onClick={() => handleDispatch(t.id)}
                                  className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer shadow shadow-emerald-500/10"
                                >
                                  Dispatch
                                </button>
                                <button
                                  onClick={() => handleCancel(t.id)}
                                  className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold px-3 py-1.5 rounded-lg text-xs transition border border-slate-750 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            )}

                            {t.status === 'Dispatched' && (
                              <>
                                <button
                                  onClick={() => handleOpenComplete(t)}
                                  className="bg-blue-500 hover:bg-blue-600 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer shadow shadow-blue-500/10"
                                >
                                  Complete
                                </button>
                                <button
                                  onClick={() => handleCancel(t.id)}
                                  className="bg-slate-805 hover:bg-slate-750 text-slate-300 font-bold px-3 py-1.5 rounded-lg text-xs transition border border-slate-750 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Complete Trip Modal */}
      {showCompleteModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold">Complete Transport Trip</h3>
              <button onClick={() => setShowCompleteModal(false)} className="text-slate-400 hover:text-slate-200 text-lg cursor-pointer">✕</button>
            </div>
            
            <form onSubmit={handleCompleteSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div className="bg-slate-950 border border-slate-850/50 rounded-xl p-3.5 text-slate-400 space-y-1">
                <p>Current Vehicle Odometer: <span className="text-slate-200 font-medium">{completingVehicleOdo} km</span></p>
                <p className="text-[10px] text-slate-500 leading-normal">Final Odometer must be greater than or equal to current odometer.</p>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Final Odometer (km) *</label>
                <input
                  type="number"
                  value={finalOdo}
                  onChange={(e) => setFinalOdo(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none"
                  required
                />
                {completeErrors.final_odometer && (
                  <span className="text-red-400 text-[10px] mt-1 block">{completeErrors.final_odometer[0]}</span>
                )}
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Fuel Consumed (Liters) *</label>
                <input
                  type="number"
                  value={fuelConsumed}
                  onChange={(e) => setFuelConsumed(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none"
                  required
                />
                {completeErrors.fuel_consumed && (
                  <span className="text-red-400 text-[10px] mt-1 block">{completeErrors.fuel_consumed[0]}</span>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCompleteModal(false)}
                  className="bg-slate-800 hover:bg-slate-750 text-slate-350 px-4 py-2.5 rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 px-5 py-2.5 rounded-xl font-bold transition cursor-pointer shadow-lg shadow-emerald-500/10"
                >
                  Confirm Completion
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
