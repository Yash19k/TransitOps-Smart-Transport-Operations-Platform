import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import maintenanceService from '../api/maintenanceService';
import apiClient from '../api/apiClient';
import AppShell from '../components/layout/AppShell';

export default function Maintenance() {
  const { user } = useAuth();
  
  const [logs, setLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [formErrors, setFormErrors] = useState({});

  const isFleetManager = user?.role === 'Fleet Manager';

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

  const eligibleVehicles = vehicles.filter((v) => v.status === 'Available');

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
      setSelectedVehicleId(''); setServiceType(''); setDescription(''); setCost('');
      setDate(new Date().toISOString().split('T')[0]);
      refreshData();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) { setFormErrors(err.response.data); }
      else { alert('An unexpected error occurred during creation.'); }
    }
  };

  const handleCloseMaintenance = async (id) => {
    if (confirm('Are you sure you want to close this maintenance log?')) {
      try { await maintenanceService.close(id); refreshData(); }
      catch (err) {
        console.error(err);
        const errMsg = err.response?.data?.error || 'Failed to close maintenance log.';
        alert(`Error: ${errMsg}`);
      }
    }
  };

  return (
    <AppShell title="Maintenance">
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800">Maintenance Registry</h2>
        <p className="text-slate-500 text-sm mt-0.5">Log servicing events and track vehicle shop histories</p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 p-6 rounded-2xl text-center space-y-3">
          <p className="text-sm font-semibold">{error}</p>
          <button onClick={refreshData} className="btn-danger">Retry</button>
        </div>
      )}

      {loading && logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-slate-500 text-sm">Loading Maintenance Workspace...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
          {/* Left Column: Create Maintenance Log */}
          <div className="card p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Log Maintenance</h3>
              <p className="text-xs text-slate-500">Submit new workshop service record (will save as Active)</p>
            </div>

            {isFleetManager ? (
              <form onSubmit={handleCreateMaintenance} className="space-y-4 text-xs font-semibold text-slate-700">
                <div>
                  <label className="block text-slate-500 mb-1">Select Vehicle *</label>
                  <select value={selectedVehicleId} onChange={(e) => setSelectedVehicleId(e.target.value)} className="select-field" required>
                    <option value="">Choose Available Vehicle...</option>
                    {eligibleVehicles.map((v) => (<option key={v.id} value={v.id}>{v.name_model} ({v.registration_number})</option>))}
                  </select>
                  {formErrors.vehicle && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{formErrors.vehicle[0]}</span>}
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Service Type *</label>
                  <input type="text" value={serviceType} onChange={(e) => setServiceType(e.target.value)} placeholder="e.g. Engine Tuning, Brake Change" className="input-field" required />
                  {formErrors.service_type && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{formErrors.service_type[0]}</span>}
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Description</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="3" placeholder="Details of servicing performed..." className="input-field resize-none" />
                  {formErrors.description && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{formErrors.description[0]}</span>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-500 mb-1">Cost (INR) *</label>
                    <input type="number" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="Cost" className="input-field" required />
                    {formErrors.cost && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{formErrors.cost[0]}</span>}
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Date *</label>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" required />
                    {formErrors.date && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{formErrors.date[0]}</span>}
                  </div>
                </div>
                {formErrors.error && (
                  <div className="bg-rose-50 border border-rose-250 text-rose-700 p-3 rounded-xl text-[11px] leading-relaxed font-semibold">⚠️ {formErrors.error}</div>
                )}
                <button type="submit" className="btn-primary w-full py-2.5 mt-4 text-xs">Create Maintenance</button>
              </form>
            ) : (
              <div className="text-slate-400 text-center text-xs py-10 leading-relaxed">
                Fleet Manager credentials are required to register new maintenance tasks or close logs.
              </div>
            )}
          </div>

          {/* Right Columns: Service Logs List */}
          <div className="xl:col-span-2 card p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Service Logs</h3>
              <p className="text-xs text-slate-500">Live listing of active and history logs</p>
            </div>

            {logs.length === 0 ? (
              <div className="py-20 text-center text-slate-400 text-sm">No maintenance records found.</div>
            ) : (
              <div className="space-y-4">
                {logs.map((log) => (
                  <div key={log.id} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition hover:shadow-sm">
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-center space-x-3 flex-wrap">
                        <span className="text-blue-600 font-bold text-sm">
                          {log.vehicle_name} ({log.vehicle_registration})
                        </span>
                        <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          log.status === 'Active' ? 'badge-in-shop' : 'badge-completed'
                        }`}>{log.status}</span>
                      </div>
                      <div className="text-xs space-y-1 text-slate-500">
                        <p className="text-slate-800 font-bold text-sm">{log.service_type}</p>
                        {log.description && <p className="text-slate-500 italic">"{log.description}"</p>}
                        <p>
                          Cost: <span className="text-slate-700 font-semibold">INR {parseFloat(log.cost).toLocaleString()}</span> | Date: <span className="text-slate-700">{log.date}</span>
                        </p>
                      </div>
                    </div>

                    {isFleetManager && log.status === 'Active' && (
                      <button onClick={() => handleCloseMaintenance(log.id)} className="btn-success py-1.5 px-3.5 text-xs self-end md:self-center shrink-0">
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
    </AppShell>
  );
}
