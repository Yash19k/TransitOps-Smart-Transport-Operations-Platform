import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import maintenanceService from '../api/maintenanceService';
import apiClient from '../api/apiClient';

export default function Maintenance() {
  const { user, logout } = useAuth();
  
  // Data State
  const [logs, setLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State - Log Maintenance
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [formErrors, setFormErrors] = useState({});

  const isFleetManager = user?.role === 'Fleet Manager';

  // Navigation Items
  const navItems = [
    { name: 'Dashboard', active: false, icon: '📊', path: '/dashboard' },
    { name: 'Fleet', active: false, icon: '🚚', path: '/fleet' },
    { name: 'Drivers', active: false, icon: '👤', path: '/drivers' },
    { name: 'Trips', active: false, icon: '✈️', path: '/trips' },
    { name: 'Maintenance', active: true, icon: '🔧', path: '/maintenance' },
    { name: 'Fuel & Expenses', active: false, icon: '💳', path: '/finance' },
    { name: 'Analytics', active: false, icon: '📈', path: '/analytics' },
    { name: 'Settings', active: false, icon: '⚙️', path: '/settings' },
  ];

  const refreshData = async () => {
    setLoading(true);
    setError('');
    try {
      const [logsData, vehiclesData] = await Promise.all([
        maintenanceService.list(),
        apiClient.get('/api/vehicles/').then((res) => res.data),
      ]);
      setLogs(logsData);
      setVehicles(vehiclesData);
    } catch (err) {
      console.error(err);
      setError('Failed to load maintenance logs workspace.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Filter vehicles to show only Available vehicles for selection
  const eligibleVehicles = vehicles.filter(
    (v) => v.status === 'Available'
  );

  const handleCreateMaintenance = async (e) => {
    e.preventDefault();
    setFormErrors({});

    const payload = {
      vehicle: parseInt(selectedVehicleId),
      service_type: serviceType,
      description,
      cost: parseFloat(cost || 0),
      date,
    };

    try {
      await maintenanceService.create(payload);
      // Reset form
      setSelectedVehicleId('');
      setServiceType('');
      setDescription('');
      setCost('');
      setDate(new Date().toISOString().split('T')[0]);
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

  const handleCloseMaintenance = async (id) => {
    if (confirm('Are you sure you want to close this maintenance log?')) {
      try {
        await maintenanceService.close(id);
        refreshData();
      } catch (err) {
        console.error(err);
        const errMsg = err.response?.data?.error || 'Failed to close maintenance log.';
        alert(`Error: ${errMsg}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-955 bg-slate-950 text-slate-100 flex font-sans">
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
            <h2 className="text-3xl font-extrabold tracking-tight">Maintenance Registry</h2>
            <p className="text-slate-400 text-sm mt-1">Log servicing events and track vehicle shop histories</p>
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

          {loading && logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-400"></div>
              <p className="text-slate-400 text-sm">Loading Maintenance Workspace...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
              {/* Left Column: Create Maintenance Log */}
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
                <div>
                  <h3 className="text-lg font-bold">Log Maintenance</h3>
                  <p className="text-xs text-slate-400 mt-1">Submit new workshop service record (will save as Active)</p>
                </div>

                {isFleetManager ? (
                  <form onSubmit={handleCreateMaintenance} className="space-y-4 text-xs font-semibold">
                    <div>
                      <label className="block text-slate-400 mb-1">Select Vehicle *</label>
                      <select
                        value={selectedVehicleId}
                        onChange={(e) => setSelectedVehicleId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-300 outline-none cursor-pointer"
                        required
                      >
                        <option value="">Choose Available Vehicle...</option>
                        {eligibleVehicles.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name_model} ({v.registration_number})
                          </option>
                        ))}
                      </select>
                      {formErrors.vehicle && (
                        <span className="text-red-400 text-[10px] mt-1 block">{formErrors.vehicle[0]}</span>
                      )}
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1">Service Type *</label>
                      <input
                        type="text"
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value)}
                        placeholder="e.g. Engine Tuning, Brake Change"
                        className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-300 outline-none"
                        required
                      />
                      {formErrors.service_type && (
                        <span className="text-red-400 text-[10px] mt-1 block">{formErrors.service_type[0]}</span>
                      )}
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1">Description</label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows="3"
                        placeholder="Details of servicing performed..."
                        className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-300 outline-none resize-none"
                      />
                      {formErrors.description && (
                        <span className="text-red-400 text-[10px] mt-1 block">{formErrors.description[0]}</span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 mb-1">Cost (INR) *</label>
                        <input
                          type="number"
                          value={cost}
                          onChange={(e) => setCost(e.target.value)}
                          placeholder="Cost"
                          className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-300 outline-none"
                          required
                        />
                        {formErrors.cost && (
                          <span className="text-red-400 text-[10px] mt-1 block">{formErrors.cost[0]}</span>
                        )}
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Date *</label>
                        <input
                          type="date"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-350 outline-none"
                          required
                        />
                        {formErrors.date && (
                          <span className="text-red-400 text-[10px] mt-1 block">{formErrors.date[0]}</span>
                        )}
                      </div>
                    </div>

                    {formErrors.error && (
                      <div className="bg-red-950/40 border border-red-500/20 text-red-400 p-3 rounded-xl text-[11px] leading-relaxed">
                        ⚠️ {formErrors.error}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 py-3 rounded-xl transition font-bold text-xs cursor-pointer shadow-lg shadow-emerald-500/10 mt-4"
                    >
                      Create Maintenance
                    </button>
                  </form>
                ) : (
                  <div className="text-slate-500 text-center text-xs py-10 leading-relaxed">
                    Fleet Manager credentials are required to register new maintenance tasks or close logs.
                  </div>
                )}
              </div>

              {/* Right Columns: Service Logs List */}
              <div className="xl:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
                <div>
                  <h3 className="text-lg font-bold">Service Logs</h3>
                  <p className="text-xs text-slate-400 mt-1">Live listing of active and history logs</p>
                </div>

                {logs.length === 0 ? (
                  <div className="py-20 text-center text-slate-500 text-sm">
                    No maintenance records found.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {logs.map((log) => (
                      <div
                        key={log.id}
                        className="bg-slate-950 border border-slate-850 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center space-x-3">
                            <span className="text-emerald-450 font-bold text-sm">
                              {log.vehicle_name} ({log.vehicle_registration})
                            </span>
                            <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              log.status === 'Active'
                                ? 'bg-blue-950 text-blue-300 border border-blue-500/20'
                                : 'bg-emerald-950 text-emerald-300 border border-emerald-500/20'
                            }`}>
                              {log.status}
                            </span>
                          </div>
                          
                          <div className="text-xs space-y-1 text-slate-400">
                            <p className="text-slate-200 font-semibold">{log.service_type}</p>
                            {log.description && <p className="text-slate-450 italic">"{log.description}"</p>}
                            <p>
                              Cost: <span className="text-slate-350 font-medium">INR {parseFloat(log.cost).toLocaleString()}</span> | Date: <span className="text-slate-350">{log.date}</span>
                            </p>
                          </div>
                        </div>

                        {/* Fleet Manager Close Action */}
                        {isFleetManager && log.status === 'Active' && (
                          <button
                            onClick={() => handleCloseMaintenance(log.id)}
                            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4.5 py-2 rounded-xl text-xs transition cursor-pointer shadow shadow-emerald-500/10 self-end md:self-center"
                          >
                            Close Maintenance
                          </button>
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
    </div>
  );
}
