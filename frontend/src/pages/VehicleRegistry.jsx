import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import vehicleService from '../api/vehicleService';
import AppShell from '../components/layout/AppShell';

export default function VehicleRegistry() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchReg, setSearchReg] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingId, setEditingId] = useState(null);

  const [regNo, setRegNo] = useState('');
  const [nameModel, setNameModel] = useState('');
  const [vehicleType, setVehicleType] = useState('Van');
  const [capacity, setCapacity] = useState('');
  const [odometer, setOdometer] = useState('');
  const [acqCost, setAcqCost] = useState('');
  const [status, setStatus] = useState('Available');
  const [region, setRegion] = useState('East');
  const [formErrors, setFormErrors] = useState({});

  const isFleetManager = user?.role === 'Fleet Manager';

  const fetchVehicles = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await vehicleService.list({
        type: typeFilter,
        status: statusFilter,
        registration_number: searchReg,
      });
      setVehicles(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch fleet registry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [typeFilter, statusFilter, searchReg]);

  const resetForm = () => {
    setRegNo(''); setNameModel(''); setVehicleType('Van'); setCapacity('');
    setOdometer(''); setAcqCost(''); setStatus('Available'); setRegion('East'); setFormErrors({});
  };

  const handleOpenCreate = () => { resetForm(); setModalMode('create'); setShowModal(true); };

  const handleOpenEdit = (vehicle) => {
    setFormErrors({}); setEditingId(vehicle.id); setRegNo(vehicle.registration_number);
    setNameModel(vehicle.name_model); setVehicleType(vehicle.type);
    setCapacity(vehicle.maximum_load_capacity); setOdometer(vehicle.odometer);
    setAcqCost(vehicle.acquisition_cost); setStatus(vehicle.status);
    setRegion(vehicle.region); setModalMode('edit'); setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormErrors({});
    const payload = {
      registration_number: regNo, name_model: nameModel, type: vehicleType,
      maximum_load_capacity: parseFloat(capacity), odometer: parseFloat(odometer),
      acquisition_cost: parseFloat(acqCost), status, region,
    };
    try {
      if (modalMode === 'create') { await vehicleService.create(payload); }
      else { await vehicleService.update(editingId, payload); }
      setShowModal(false); fetchVehicles();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) { setFormErrors(err.response.data); }
      else { alert('An unexpected error occurred.'); }
    }
  };

  const handleDelete = async (id, regNo) => {
    if (confirm(`Are you sure you want to delete vehicle ${regNo}?`)) {
      try { await vehicleService.delete(id); fetchVehicles(); }
      catch (err) { console.error(err); alert('Failed to delete vehicle.'); }
    }
  };

  return (
    <AppShell title="Fleet Registry" showSearch searchPlaceholder="Search by registration number..." searchQuery={searchReg} onSearchChange={setSearchReg}>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800">Fleet Registry</h2>
          <p className="text-slate-500 text-sm mt-0.5">Manage and view smart transport vehicle assets</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 bg-white/40 backdrop-blur-md border border-slate-200/50 p-2 rounded-xl">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 px-1">Type</label>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="select-filter">
              <option value="All">All Types</option><option value="Van">Van</option><option value="Truck">Truck</option><option value="Mini">Mini</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 px-1">Status</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="select-filter">
              <option value="All">All Statuses</option><option value="Available">Available</option><option value="On Trip">On Trip</option><option value="In Shop">In Shop</option><option value="Retired">Retired</option>
            </select>
          </div>
          {isFleetManager && (
            <div className="self-end px-1">
              <button onClick={handleOpenCreate} className="btn-primary py-2 text-xs font-bold">+ Add Vehicle</button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-blue-50/55 border border-blue-200/60 p-3.5 rounded-2xl text-xs text-slate-600 flex items-center space-x-2">
        <span>ℹ️</span> 
        <span><strong className="text-slate-700 font-bold">Rule:</strong> Registration No. must be unique · Retired/In Shop vehicles are hidden from Trip Dispatcher.</span>
      </div>

      {loading && vehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-slate-500 text-sm">Loading vehicle registry...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 p-6 rounded-2xl text-center space-y-3">
          <p className="text-sm font-semibold">{error}</p>
          <button onClick={fetchVehicles} className="btn-danger">Retry</button>
        </div>
      ) : vehicles.length === 0 ? (
        <div className="card p-16 text-center text-slate-400 text-sm">No vehicles found matching the criteria.</div>
      ) : (
        <div className="table-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 text-xs font-bold uppercase bg-slate-50/50">
                  <th className="py-4 px-6">Registration</th>
                  <th className="py-4 px-6">Vehicle</th>
                  <th className="py-4 px-6">Type</th>
                  <th className="py-4 px-6">Capacity (kg)</th>
                  <th className="py-4 px-6">Odometer (km)</th>
                  <th className="py-4 px-6">Acq. Cost (INR)</th>
                  <th className="py-4 px-6">Status</th>
                  {isFleetManager && <th className="py-4 px-6 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v.id} className="border-b border-slate-100/60 hover:bg-slate-50/40 transition">
                    <td className="py-4 px-6 font-bold text-blue-600">{v.registration_number}</td>
                    <td className="py-4 px-6 font-semibold text-slate-700">{v.name_model}</td>
                    <td className="py-4 px-6 text-slate-500">{v.type}</td>
                    <td className="py-4 px-6 text-slate-600 font-semibold">{parseFloat(v.maximum_load_capacity).toLocaleString()}</td>
                    <td className="py-4 px-6 text-slate-600">{parseFloat(v.odometer).toLocaleString()}</td>
                    <td className="py-4 px-6 text-slate-600">₹{parseFloat(v.acquisition_cost).toLocaleString()}</td>
                    <td className="py-4 px-6">
                      <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        v.status === 'Available' ? 'badge-available' :
                        v.status === 'On Trip' ? 'badge-on-trip' :
                        v.status === 'In Shop' ? 'badge-in-shop' :
                        'badge-retired'
                      }`}>{v.status}</span>
                    </td>
                    {isFleetManager && (
                      <td className="py-4 px-6 text-right space-x-2">
                        <button onClick={() => handleOpenEdit(v)} className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-xl transition cursor-pointer">Edit</button>
                        <button onClick={() => handleDelete(v.id, v.registration_number)} className="btn-danger">Delete</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200/80 rounded-3xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-lg font-bold text-slate-800">{modalMode === 'create' ? 'Add New Vehicle' : 'Edit Vehicle Details'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 text-sm font-semibold text-slate-700">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-450 uppercase tracking-wider mb-1">Registration Number *</label>
                  <input type="text" value={regNo} onChange={(e) => setRegNo(e.target.value)} className="input-field" placeholder="e.g. GJ01AB1201" required />
                  {formErrors.registration_number && <span className="text-rose-500 text-xs mt-1 block font-medium">{formErrors.registration_number[0]}</span>}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-450 uppercase tracking-wider mb-1">Vehicle Name/Model *</label>
                  <input type="text" value={nameModel} onChange={(e) => setNameModel(e.target.value)} className="input-field" placeholder="e.g. Tata Ace Gold" required />
                  {formErrors.name_model && <span className="text-rose-500 text-xs mt-1 block font-medium">{formErrors.name_model[0]}</span>}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-455 uppercase tracking-wider mb-1">Type *</label>
                  <select value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} className="select-field">
                    <option value="Van">Van</option><option value="Truck">Truck</option><option value="Mini">Mini</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-455 uppercase tracking-wider mb-1">Region *</label>
                  <select value={region} onChange={(e) => setRegion(e.target.value)} className="select-field">
                    <option value="East">East</option><option value="West">West</option><option value="North">North</option><option value="South">South</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-455 uppercase tracking-wider mb-1">Max Capacity (kg) *</label>
                  <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="input-field" required />
                  {formErrors.maximum_load_capacity && <span className="text-rose-500 text-xs mt-1 block font-medium">{formErrors.maximum_load_capacity[0]}</span>}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-455 uppercase tracking-wider mb-1">Odometer (km) *</label>
                  <input type="number" value={odometer} onChange={(e) => setOdometer(e.target.value)} className="input-field" required />
                  {formErrors.odometer && <span className="text-rose-500 text-xs mt-1 block font-medium">{formErrors.odometer[0]}</span>}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-455 uppercase tracking-wider mb-1">Acq. Cost (INR) *</label>
                  <input type="number" value={acqCost} onChange={(e) => setAcqCost(e.target.value)} className="input-field" required />
                  {formErrors.acquisition_cost && <span className="text-rose-500 text-xs mt-1 block font-medium">{formErrors.acquisition_cost[0]}</span>}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-455 uppercase tracking-wider mb-1">Status *</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="select-field">
                  <option value="Available">Available</option><option value="On Trip">On Trip</option><option value="In Shop">In Shop</option><option value="Retired">Retired</option>
                </select>
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
