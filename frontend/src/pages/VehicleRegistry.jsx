import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import vehicleService from '../api/vehicleService';

export default function VehicleRegistry() {
  const { user, logout } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Filter State
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchReg, setSearchReg] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [editingId, setEditingId] = useState(null);

  // Form State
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

  // Sidebar navigation options
  const navItems = [
    { name: 'Dashboard', active: false, icon: '📊', path: '/dashboard' },
    { name: 'Fleet', active: true, icon: '🚚', path: '/fleet' },
    { name: 'Drivers', active: false, icon: '👤', path: '/drivers' },
    { name: 'Trips', active: false, icon: '✈️', path: '/trips' },
    { name: 'Maintenance', active: false, icon: '🔧', path: '/maintenance' },
    { name: 'Fuel & Expenses', active: false, icon: '💳', path: '/finance' },
    { name: 'Analytics', active: false, icon: '📈', path: '/analytics' },
    { name: 'Settings', active: false, icon: '⚙️', path: '/settings' },
  ];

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
    setRegNo('');
    setNameModel('');
    setVehicleType('Van');
    setCapacity('');
    setOdometer('');
    setAcqCost('');
    setStatus('Available');
    setRegion('East');
    setFormErrors({});
  };

  const handleOpenCreate = () => {
    resetForm();
    setModalMode('create');
    setShowModal(true);
  };

  const handleOpenEdit = (vehicle) => {
    setFormErrors({});
    setEditingId(vehicle.id);
    setRegNo(vehicle.registration_number);
    setNameModel(vehicle.name_model);
    setVehicleType(vehicle.type);
    setCapacity(vehicle.maximum_load_capacity);
    setOdometer(vehicle.odometer);
    setAcqCost(vehicle.acquisition_cost);
    setStatus(vehicle.status);
    setRegion(vehicle.region);
    setModalMode('edit');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormErrors({});
    
    const payload = {
      registration_number: regNo,
      name_model: nameModel,
      type: vehicleType,
      maximum_load_capacity: parseFloat(capacity),
      odometer: parseFloat(odometer),
      acquisition_cost: parseFloat(acqCost),
      status,
      region,
    };

    try {
      if (modalMode === 'create') {
        await vehicleService.create(payload);
      } else {
        await vehicleService.update(editingId, payload);
      }
      setShowModal(false);
      fetchVehicles();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        setFormErrors(err.response.data);
      } else {
        alert('An unexpected error occurred.');
      }
    }
  };

  const handleDelete = async (id, regNo) => {
    if (confirm(`Are you sure you want to delete vehicle ${regNo}?`)) {
      try {
        await vehicleService.delete(id);
        fetchVehicles();
      } catch (err) {
        console.error(err);
        alert('Failed to delete vehicle. Enforce rules or permissions.');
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
              placeholder="Search by registration number..."
              value={searchReg}
              onChange={(e) => setSearchReg(e.target.value)}
              className="bg-transparent border-none text-sm focus:outline-none w-full placeholder-slate-500"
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

        {/* Workspace Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">Fleet Registry</h2>
              <p className="text-slate-400 text-sm mt-1">Manage and view smart transport vehicle assets</p>
            </div>

            {/* Actions Bar */}
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Type</label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="All">All Types</option>
                  <option value="Van">Van</option>
                  <option value="Truck">Truck</option>
                  <option value="Mini">Mini</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="All">All Statuses</option>
                  <option value="Available">Available</option>
                  <option value="On Trip">On Trip</option>
                  <option value="In Shop">In Shop</option>
                  <option value="Retired">Retired</option>
                </select>
              </div>
              {isFleetManager && (
                <div className="self-end">
                  <button
                    onClick={handleOpenCreate}
                    className="bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition cursor-pointer shadow-lg shadow-emerald-500/10"
                  >
                    + Add Vehicle
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Rules Banner */}
          <div className="bg-slate-900/50 border border-slate-850 p-3.5 rounded-xl text-xs text-slate-400">
            ℹ️ <span className="font-semibold text-slate-300">Rule:</span> Registration No. must be unique · Retired/In Shop vehicles are hidden from Trip Dispatcher.
          </div>

          {/* Loading, Error and Table States */}
          {loading && vehicles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-400"></div>
              <p className="text-slate-400 text-sm">Loading vehicle registry...</p>
            </div>
          ) : error ? (
            <div className="bg-red-950/40 border border-red-500/30 text-red-200 p-6 rounded-2xl text-center space-y-3">
              <p className="text-sm font-semibold">{error}</p>
              <button
                onClick={fetchVehicles}
                className="bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs px-4 py-2 rounded-xl font-bold border border-red-500/30 cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : vehicles.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center text-slate-500 text-sm">
              No vehicles found matching the criteria.
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 text-xs font-bold uppercase bg-slate-900/40">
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
                      <tr key={v.id} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition">
                        <td className="py-4 px-6 font-bold text-emerald-450">{v.registration_number}</td>
                        <td className="py-4 px-6 font-semibold">{v.name_model}</td>
                        <td className="py-4 px-6 text-slate-350">{v.type}</td>
                        <td className="py-4 px-6 text-slate-350">{parseFloat(v.maximum_load_capacity).toLocaleString()}</td>
                        <td className="py-4 px-6 text-slate-350">{parseFloat(v.odometer).toLocaleString()}</td>
                        <td className="py-4 px-6 text-slate-350">{parseFloat(v.acquisition_cost).toLocaleString()}</td>
                        <td className="py-4 px-6">
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            v.status === 'Available' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/20' :
                            v.status === 'On Trip' ? 'bg-blue-950 text-blue-300 border border-blue-500/20' :
                            v.status === 'In Shop' ? 'bg-amber-950 text-amber-300 border border-amber-500/20' :
                            'bg-red-950 text-red-300 border border-red-500/20'
                          }`}>
                            {v.status}
                          </span>
                        </td>
                        {isFleetManager && (
                          <td className="py-4 px-6 text-right space-x-2">
                            <button
                              onClick={() => handleOpenEdit(v)}
                              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 px-2.5 py-1 rounded-lg transition cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(v.id, v.registration_number)}
                              className="text-xs font-bold text-red-400 hover:text-red-350 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 px-2.5 py-1 rounded-lg transition cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-lg font-bold">{modalMode === 'create' ? 'Add New Vehicle' : 'Edit Vehicle Details'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-200 text-lg cursor-pointer">✕</button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Registration Number *</label>
                  <input
                    type="text"
                    value={regNo}
                    onChange={(e) => setRegNo(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none"
                    required
                  />
                  {formErrors.registration_number && (
                    <span className="text-red-400 text-xs mt-1 block">{formErrors.registration_number[0]}</span>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Vehicle Name/Model *</label>
                  <input
                    type="text"
                    value={nameModel}
                    onChange={(e) => setNameModel(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none"
                    required
                  />
                  {formErrors.name_model && (
                    <span className="text-red-400 text-xs mt-1 block">{formErrors.name_model[0]}</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Type *</label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none cursor-pointer"
                  >
                    <option value="Van">Van</option>
                    <option value="Truck">Truck</option>
                    <option value="Mini">Mini</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Region *</label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none cursor-pointer"
                  >
                    <option value="East">East</option>
                    <option value="West">West</option>
                    <option value="North">North</option>
                    <option value="South">South</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Max Capacity (kg) *</label>
                  <input
                    type="number"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none"
                    required
                  />
                  {formErrors.maximum_load_capacity && (
                    <span className="text-red-400 text-xs mt-1 block">{formErrors.maximum_load_capacity[0]}</span>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Odometer (km) *</label>
                  <input
                    type="number"
                    value={odometer}
                    onChange={(e) => setOdometer(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none"
                    required
                  />
                  {formErrors.odometer && (
                    <span className="text-red-400 text-xs mt-1 block">{formErrors.odometer[0]}</span>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Acq. Cost (INR) *</label>
                  <input
                    type="number"
                    value={acqCost}
                    onChange={(e) => setAcqCost(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none"
                    required
                  />
                  {formErrors.acquisition_cost && (
                    <span className="text-red-400 text-xs mt-1 block">{formErrors.acquisition_cost[0]}</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Status *</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none cursor-pointer"
                >
                  <option value="Available">Available</option>
                  <option value="On Trip">On Trip</option>
                  <option value="In Shop">In Shop</option>
                  <option value="Retired">Retired</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="bg-slate-800 hover:bg-slate-750 text-slate-300 px-4 py-2.5 rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 px-5 py-2.5 rounded-xl font-bold transition cursor-pointer shadow-lg shadow-emerald-500/10"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
