import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import tripService from '../api/tripService';
import AppShell from '../components/layout/AppShell';

export default function TripManagement() {
  const { user } = useAuth();
  
  const [trips, setTrips] = useState([]);
  const [availableVehicles, setAvailableVehicles] = useState([]);
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [tripNo, setTripNo] = useState('');
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [cargoWeight, setCargoWeight] = useState('');
  const [plannedDistance, setPlannedDistance] = useState('');
  const [revenue, setRevenue] = useState('');
  const [formErrors, setFormErrors] = useState({});

  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completingTripId, setCompletingTripId] = useState(null);
  const [completingVehicleOdo, setCompletingVehicleOdo] = useState(0);
  const [finalOdo, setFinalOdo] = useState('');
  const [fuelConsumed, setFuelConsumed] = useState('');
  const [completeErrors, setCompleteErrors] = useState({});

  const isDispatcher = user?.role === 'Dispatcher';

  const selectedVehicleObj = availableVehicles.find((v) => v.id === parseInt(selectedVehicleId));
  const selectedDriverObj = availableDrivers.find((d) => d.id === parseInt(selectedDriverId));

  const capacityWarning =
    selectedVehicleObj &&
    cargoWeight &&
    parseFloat(cargoWeight) > parseFloat(selectedVehicleObj.maximum_load_capacity);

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
      trip_number: tripNo, source, destination,
      vehicle: parseInt(selectedVehicleId), driver: parseInt(selectedDriverId),
      cargo_weight: parseFloat(cargoWeight), planned_distance: parseFloat(plannedDistance),
      revenue: parseFloat(revenue || 0),
    };
    try {
      await tripService.create(payload);
      setTripNo(''); setSource(''); setDestination(''); setSelectedVehicleId('');
      setSelectedDriverId(''); setCargoWeight(''); setPlannedDistance(''); setRevenue('');
      refreshData();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) { setFormErrors(err.response.data); }
      else { alert('An unexpected error occurred during creation.'); }
    }
  };

  const handleDispatch = async (id) => {
    try { await tripService.dispatch(id); refreshData(); }
    catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.error || 'Dispatch rejected by backend business rules.';
      alert(`Dispatch Error: ${errMsg}`);
    }
  };

  const handleOpenComplete = (trip) => {
    setCompletingTripId(trip.id);
    setCompletingVehicleOdo(parseFloat(trip.vehicle_odometer || 0));
    const vObj = availableVehicles.find((v) => v.registration_number === trip.vehicle_registration);
    if (vObj) { setCompletingVehicleOdo(parseFloat(vObj.odometer)); }
    setFinalOdo(''); setFuelConsumed(''); setCompleteErrors({}); setShowCompleteModal(true);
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
      setShowCompleteModal(false); refreshData();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) { setCompleteErrors(err.response.data); }
      else { alert('Completion failed due to unexpected backend rules.'); }
    }
  };

  const handleCancel = async (id) => {
    if (confirm('Are you sure you want to cancel this trip?')) {
      try { await tripService.cancel(id); refreshData(); }
      catch (err) {
        console.error(err);
        const errMsg = err.response?.data?.error || 'Cancellation rejected.';
        alert(`Cancellation Error: ${errMsg}`);
      }
    }
  };

  return (
    <AppShell title="Trip Dispatcher">
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800">Trip Dispatcher</h2>
        <p className="text-slate-500 text-sm mt-0.5">Create, validate, dispatch and complete operational trips</p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 p-6 rounded-2xl text-center space-y-3">
          <p className="text-sm font-semibold">{error}</p>
          <button onClick={refreshData} className="btn-danger">Retry</button>
        </div>
      )}

      {loading && trips.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-slate-500 text-sm">Loading Dispatcher Workspace...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
          {/* Left Column: Create Trip */}
          <div className="card p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Create Trip</h3>
              <p className="text-xs text-slate-555">Submit new trips (Will initially save as Draft)</p>
            </div>

            {isDispatcher ? (
              <form onSubmit={handleCreateTrip} className="space-y-4 text-xs font-semibold text-slate-700">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-500 mb-1">Trip Number *</label>
                    <input type="text" value={tripNo} onChange={(e) => setTripNo(e.target.value)} className="input-field" placeholder="e.g. TRP-001" required />
                    {formErrors.trip_number && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{formErrors.trip_number[0]}</span>}
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Revenue (INR)</label>
                    <input type="number" value={revenue} onChange={(e) => setRevenue(e.target.value)} className="input-field" placeholder="0" />
                    {formErrors.revenue && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{formErrors.revenue[0]}</span>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-500 mb-1">Source *</label>
                    <input type="text" value={source} onChange={(e) => setSource(e.target.value)} className="input-field" placeholder="e.g. Ahmedabad" required />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Destination *</label>
                    <input type="text" value={destination} onChange={(e) => setDestination(e.target.value)} className="input-field" placeholder="e.g. Surat" required />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1">Vehicle Assignment *</label>
                  <select value={selectedVehicleId} onChange={(e) => setSelectedVehicleId(e.target.value)} className="select-field" required>
                    <option value="">Select Available Vehicle...</option>
                    {availableVehicles.map((v) => (<option key={v.id} value={v.id}>{v.name_model} ({v.registration_number})</option>))}
                  </select>
                </div>

                {selectedVehicleObj && (
                  <div className="bg-blue-50/70 border border-blue-200/50 rounded-2xl p-4 space-y-1 text-slate-600 text-[11px]">
                    <p className="text-slate-800 font-bold">Vehicle Details:</p>
                    <p>Model: <span className="text-slate-700 font-semibold">{selectedVehicleObj.name_model}</span></p>
                    <p>Max Capacity: <span className="text-slate-700 font-semibold">{selectedVehicleObj.maximum_load_capacity} kg</span></p>
                    <p>Odometer: <span className="text-slate-700 font-semibold">{selectedVehicleObj.odometer} km</span></p>
                  </div>
                )}

                <div>
                  <label className="block text-slate-500 mb-1">Driver Assignment *</label>
                  <select value={selectedDriverId} onChange={(e) => setSelectedDriverId(e.target.value)} className="select-field" required>
                    <option value="">Select Available Driver...</option>
                    {availableDrivers.map((d) => (<option key={d.id} value={d.id}>{d.name} (Safety: {d.safety_score}%)</option>))}
                  </select>
                </div>

                {selectedDriverObj && (
                  <div className="bg-blue-50/70 border border-blue-200/50 rounded-2xl p-4 space-y-1 text-slate-600 text-[11px]">
                    <p className="text-slate-800 font-bold">Driver Details:</p>
                    <p>License: <span className="text-slate-700 font-semibold">{selectedDriverObj.license_number} ({selectedDriverObj.license_category})</span></p>
                    <p>Expiry: <span className="text-slate-700 font-semibold">{selectedDriverObj.license_expiry_date}</span></p>
                    <p>Safety Rating: <span className="text-emerald-600 font-extrabold">{selectedDriverObj.safety_score}%</span></p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-500 mb-1">Cargo Weight (kg) *</label>
                    <input type="number" value={cargoWeight} onChange={(e) => setCargoWeight(e.target.value)} className="input-field" required />
                    {formErrors.cargo_weight && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{formErrors.cargo_weight[0]}</span>}
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Distance (km) *</label>
                    <input type="number" value={plannedDistance} onChange={(e) => setPlannedDistance(e.target.value)} className="input-field" required />
                    {formErrors.planned_distance && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{formErrors.planned_distance[0]}</span>}
                  </div>
                </div>

                {capacityWarning && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-2xl text-[11px] leading-relaxed font-semibold">
                    ⚠️ Cargo weight exceeds vehicle maximum load capacity!
                  </div>
                )}

                <button type="submit" className="btn-primary w-full py-2.5 mt-4 text-xs">
                  Create Draft Trip
                </button>
              </form>
            ) : (
              <div className="text-slate-400 text-center text-xs py-10 leading-relaxed">
                Dispatcher credentials are required to dispatch trips or manage pipeline.
              </div>
            )}
          </div>

          {/* Right Columns: Live Board Feed */}
          <div className="xl:col-span-2 card p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Live Board</h3>
              <p className="text-xs text-slate-500">Live overview and actions for transport tasks</p>
            </div>

            {trips.length === 0 ? (
              <div className="py-20 text-center text-slate-400 text-sm">No active transport trips found.</div>
            ) : (
              <div className="space-y-4">
                {trips.map((t) => (
                  <div key={t.id} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition hover:shadow-sm">
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-center space-x-3 flex-wrap">
                        <span className="text-blue-600 font-bold text-sm">{t.trip_number}</span>
                        <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          t.status === 'Draft' ? 'badge-draft' :
                          t.status === 'Dispatched' ? 'badge-dispatched' :
                          t.status === 'Completed' ? 'badge-completed' :
                          'badge-cancelled'
                        }`}>{t.status}</span>
                      </div>
                      <div className="text-xs space-y-1 text-slate-500">
                        <p className="text-slate-800 font-bold flex items-center space-x-2">
                          <span>{t.source}</span>
                          <span className="text-blue-400">➔</span>
                          <span>{t.destination}</span>
                        </p>
                        <p>Vehicle: <span className="text-slate-700 font-semibold">{t.vehicle_name} ({t.vehicle_registration})</span></p>
                        <p>Driver: <span className="text-slate-700 font-semibold">{t.driver_name}</span></p>
                        <p>Cargo: <span className="text-slate-700 font-semibold">{parseFloat(t.cargo_weight).toLocaleString()} kg</span> | Planned: <span className="text-slate-700 font-semibold">{parseFloat(t.planned_distance).toLocaleString()} km</span></p>
                      </div>
                    </div>

                    {isDispatcher && (
                      <div className="flex flex-wrap md:flex-nowrap gap-2 items-center self-end md:self-center shrink-0">
                        {t.status === 'Draft' && (
                          <>
                            <button onClick={() => handleDispatch(t.id)} className="btn-primary py-1.5 px-3 text-xs">Dispatch</button>
                            <button onClick={() => handleCancel(t.id)} className="btn-secondary py-1.5 px-3 text-xs">Cancel</button>
                          </>
                        )}
                        {t.status === 'Dispatched' && (
                          <>
                            <button onClick={() => handleOpenComplete(t)} className="btn-success py-1.5 px-3 text-xs">Complete</button>
                            <button onClick={() => handleCancel(t.id)} className="btn-secondary py-1.5 px-3 text-xs text-rose-600 hover:bg-rose-50 border-rose-200">Cancel</button>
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

      {/* Complete Trip Modal */}
      {showCompleteModal && (
        <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200/80 rounded-3xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-lg font-bold text-slate-800">Complete Transport Trip</h3>
              <button onClick={() => setShowCompleteModal(false)} className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleCompleteSubmit} className="p-6 space-y-4 text-xs font-semibold text-slate-750">
              <div className="bg-blue-50 border border-blue-200/60 rounded-2xl p-4 text-slate-600 space-y-1">
                <p>Current Vehicle Odometer: <span className="text-slate-800 font-bold">{completingVehicleOdo} km</span></p>
                <p className="text-[10px] text-slate-500 leading-normal">Final Odometer must be greater than or equal to current odometer.</p>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Final Odometer (km) *</label>
                <input type="number" value={finalOdo} onChange={(e) => setFinalOdo(e.target.value)} className="input-field" required />
                {completeErrors.final_odometer && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{completeErrors.final_odometer[0]}</span>}
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Fuel Consumed (Liters) *</label>
                <input type="number" value={fuelConsumed} onChange={(e) => setFuelConsumed(e.target.value)} className="input-field" required />
                {completeErrors.fuel_consumed && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{completeErrors.fuel_consumed[0]}</span>}
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowCompleteModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-success">Confirm Completion</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
