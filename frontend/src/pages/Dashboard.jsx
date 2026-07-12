import { useState, useEffect } from 'react';
import dashboardService from '../api/dashboardService';
import AppShell from '../components/layout/AppShell';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [vehicleType, setVehicleType] = useState('All');
  const [status, setStatus] = useState('All');
  const [region, setRegion] = useState('All');

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await dashboardService.getDashboardData({
        vehicle_type: vehicleType,
        status,
        region,
      });
      setData(response);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [vehicleType, status, region]);

  return (
    <AppShell title="Dashboard Overview">
      {/* Header & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800">Operations Control</h2>
          <p className="text-slate-500 text-sm mt-0.5">Real-time status overview of TransitOps logistics pipeline</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 bg-white/40 backdrop-blur-md border border-slate-200/50 p-2.5 rounded-2xl">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 px-1">Vehicle Type</label>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              className="select-filter"
            >
              <option value="All">All Types</option>
              <option value="Van">Van</option>
              <option value="Truck">Truck</option>
              <option value="Mini">Mini</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 px-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="select-filter"
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available</option>
              <option value="On Trip">On Trip</option>
              <option value="In Shop">In Shop</option>
              <option value="Retired">Retired</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 px-1">Region</label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="select-filter"
            >
              <option value="All">All Regions</option>
              <option value="East">East</option>
              <option value="West">West</option>
              <option value="North">North</option>
              <option value="South">South</option>
            </select>
          </div>
        </div>
      </div>

      {loading && !data && (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-slate-500 text-sm">Aggregating transit data...</p>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 p-6 rounded-2xl flex flex-col items-center justify-center space-y-3">
          <span className="text-xl">⚠️</span>
          <p className="text-sm font-semibold">{error}</p>
          <button
            onClick={fetchDashboard}
            className="btn-danger"
          >
            Retry Request
          </button>
        </div>
      )}

      {data && (
        <div className="space-y-8">
          {/* KPI Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card p-5 flex flex-col justify-between min-h-[120px]">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Active Vehicles</span>
              <span className="text-3xl font-black text-slate-800 mt-2">{data.active_vehicles}</span>
            </div>
            <div className="card p-5 flex flex-col justify-between min-h-[120px]">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Available Vehicles</span>
              <span className="text-3xl font-black text-emerald-600 mt-2">{data.available_vehicles}</span>
            </div>
            <div className="card p-5 flex flex-col justify-between min-h-[120px]">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">In Maintenance</span>
              <span className="text-3xl font-black text-amber-600 mt-2">{data.vehicles_in_maintenance}</span>
            </div>
            {/* Redesigned strong KPI card for Fleet Utilization */}
            <div className="card p-5 flex flex-col justify-between min-h-[120px] relative overflow-hidden text-white" style={{ background: 'linear-gradient(135deg, #3CA7FF 0%, #168BFF 100%)' }}>
              <div className="absolute inset-0 pointer-events-none" style={{
                background: 'radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.25) 0%, transparent 60%)'
              }} />
              <span className="text-xs font-bold text-blue-100 uppercase tracking-wide relative z-10">Fleet Utilization</span>
              <span className="text-3xl font-black mt-2 relative z-10">{data.fleet_utilization}%</span>
            </div>
            
            <div className="card p-5 flex flex-col justify-between min-h-[120px]">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Active Trips</span>
              <span className="text-3xl font-black text-blue-500 mt-2">{data.active_trips}</span>
            </div>
            <div className="card p-5 flex flex-col justify-between min-h-[120px]">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Pending Trips</span>
              <span className="text-3xl font-black text-slate-700 mt-2">{data.pending_trips}</span>
            </div>
            <div className="card p-5 flex flex-col justify-between min-h-[120px] col-span-2 lg:col-span-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Drivers On Duty</span>
              <span className="text-3xl font-black text-indigo-600 mt-2">{data.drivers_on_duty}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Recent Trips Table Card */}
            <div className="lg:col-span-2 table-card p-6 space-y-4">
              <div className="flex flex-col">
                <h3 className="text-lg font-bold text-slate-800">Recent Dispatched Trips</h3>
                <p className="text-xs text-slate-500">Overview of recent shipping orders and current status</p>
              </div>
              
              {data.recent_trips.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  No active or completed trips found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 text-xs font-bold uppercase bg-slate-50/50">
                        <th className="py-3 px-4">Trip</th>
                        <th className="py-3 px-4">Vehicle</th>
                        <th className="py-3 px-4">Driver</th>
                        <th className="py-3 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recent_trips.map((trip) => (
                        <tr key={trip.trip_number} className="border-b border-slate-100/60 hover:bg-slate-50/50 transition">
                          <td className="py-3.5 px-4 font-bold text-blue-600">{trip.trip_number}</td>
                          <td className="py-3.5 px-4 font-semibold text-slate-700">{trip.vehicle}</td>
                          <td className="py-3.5 px-4 text-slate-500">{trip.driver}</td>
                          <td className="py-3.5 px-4 text-right">
                            <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              trip.status === 'Dispatched' ? 'badge-dispatched' :
                              trip.status === 'Completed' ? 'badge-completed' :
                              trip.status === 'Cancelled' ? 'badge-cancelled' :
                              'badge-draft'
                            }`}>
                              {trip.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Vehicle Status Breakdown */}
            <div className="card p-6 space-y-4">
              <div className="flex flex-col">
                <h3 className="text-lg font-bold text-slate-800">Status Breakdown</h3>
                <p className="text-xs text-slate-500">Proportional counts of fleet vehicles</p>
              </div>
              <div className="space-y-3.5">
                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center space-x-2.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200"></span>
                    <span className="text-sm font-semibold text-slate-700">Available</span>
                  </div>
                  <span className="text-sm font-bold text-emerald-600">{data.vehicle_status.available}</span>
                </div>
                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center space-x-2.5">
                    <span className="h-2 w-2 rounded-full bg-blue-500 shadow-sm shadow-blue-200"></span>
                    <span className="text-sm font-semibold text-slate-700">On Trip</span>
                  </div>
                  <span className="text-sm font-bold text-blue-600">{data.vehicle_status.on_trip}</span>
                </div>
                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center space-x-2.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500 shadow-sm shadow-amber-200"></span>
                    <span className="text-sm font-semibold text-slate-700">In Shop</span>
                  </div>
                  <span className="text-sm font-bold text-amber-600">{data.vehicle_status.in_shop}</span>
                </div>
                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center space-x-2.5">
                    <span className="h-2 w-2 rounded-full bg-slate-400 shadow-sm shadow-slate-200"></span>
                    <span className="text-sm font-semibold text-slate-700">Retired</span>
                  </div>
                  <span className="text-sm font-bold text-slate-600">{data.vehicle_status.retired}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
