import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import dashboardService from '../api/dashboardService';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Dropdown filters state
  const [vehicleType, setVehicleType] = useState('All');
  const [status, setStatus] = useState('All');
  const [region, setRegion] = useState('All');

  // Sidebar navigation options
  const navItems = [
    { name: 'Dashboard', active: true, icon: '📊', path: '/dashboard' },
    { name: 'Fleet', active: false, icon: '🚚', path: '/fleet' },
    { name: 'Drivers', active: false, icon: '👤', path: '/drivers' },
    { name: 'Trips', active: false, icon: '✈️', path: '/trips' },
    { name: 'Maintenance', active: false, icon: '🔧', path: '/maintenance' },
    { name: 'Fuel & Expenses', active: false, icon: '💳', path: '/finance' },
    { name: 'Analytics', active: false, icon: '📈', path: '/analytics' },
    { name: 'Settings', active: false, icon: '⚙️', path: '/settings' },
  ];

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
    <div className="min-h-screen bg-slate-955 bg-slate-950 text-slate-100 flex font-sans">
      {/* Sidebar Section */}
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

        {/* Dashboard Content Container */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
          {/* Header & Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">Dashboard</h2>
              <p className="text-slate-400 text-sm mt-1">Smart Transport Operations Platform Overview</p>
            </div>
            
            {/* Filter Section */}
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Vehicle Type</label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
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
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="All">All Statuses</option>
                  <option value="Available">Available</option>
                  <option value="On Trip">On Trip</option>
                  <option value="In Shop">In Shop</option>
                  <option value="Retired">Retired</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Region</label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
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

          {/* Conditional Loader states */}
          {loading && !data && (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-400"></div>
              <p className="text-slate-400 text-sm">Loading dashboard statistics...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-950/40 border border-red-500/30 text-red-200 p-6 rounded-2xl flex flex-col items-center justify-center space-y-3">
              <span className="text-xl">⚠️</span>
              <p className="text-sm font-semibold">{error}</p>
              <button
                onClick={fetchDashboard}
                className="bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs px-4 py-2 rounded-xl transition font-bold border border-red-500/30 cursor-pointer"
              >
                Retry Request
              </button>
            </div>
          )}

          {/* Main Dashboard Layout (Only render if data exists) */}
          {data && (
            <div className="space-y-8">
              {/* KPI Cards Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase">Active Vehicles</span>
                  <span className="text-3xl font-extrabold text-white mt-4">{data.active_vehicles}</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase">Available Vehicles</span>
                  <span className="text-3xl font-extrabold text-emerald-400 mt-4">{data.available_vehicles}</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase">In Maintenance</span>
                  <span className="text-3xl font-extrabold text-amber-500 mt-4">{data.vehicles_in_maintenance}</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase">Fleet Utilization</span>
                  <span className="text-3xl font-extrabold text-emerald-400 mt-4">{data.fleet_utilization}%</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase">Active Trips</span>
                  <span className="text-3xl font-extrabold text-blue-400 mt-4">{data.active_trips}</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase">Pending Trips</span>
                  <span className="text-3xl font-extrabold text-slate-300 mt-4">{data.pending_trips}</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between col-span-2 lg:col-span-2">
                  <span className="text-xs font-bold text-slate-500 uppercase">Drivers On Duty</span>
                  <span className="text-3xl font-extrabold text-indigo-400 mt-4">{data.drivers_on_duty}</span>
                </div>
              </div>

              {/* Lower Section (Recent Trips & Status breakdown) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Trips Table */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                  <h3 className="text-lg font-bold">Recent Trips</h3>
                  {data.recent_trips.length === 0 ? (
                    <div className="py-12 text-center text-slate-500 text-sm">
                      No recent trips found for the selected fleet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm border-collapse">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-500 text-xs font-bold uppercase">
                            <th className="py-3 px-4">Trip</th>
                            <th className="py-3 px-4">Vehicle</th>
                            <th className="py-3 px-4">Driver</th>
                            <th className="py-3 px-4 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.recent_trips.map((trip) => (
                            <tr key={trip.trip_number} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition">
                              <td className="py-3 px-4 font-bold text-emerald-400">{trip.trip_number}</td>
                              <td className="py-3 px-4">{trip.vehicle}</td>
                              <td className="py-3 px-4 text-slate-300">{trip.driver}</td>
                              <td className="py-3 px-4 text-right">
                                <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  trip.status === 'Dispatched' ? 'bg-blue-950 text-blue-300 border border-blue-500/20' :
                                  trip.status === 'Completed' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/20' :
                                  trip.status === 'Cancelled' ? 'bg-red-950 text-red-300 border border-red-500/20' :
                                  'bg-slate-850 text-slate-400'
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
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
                  <h3 className="text-lg font-bold">Vehicle Status Breakdown</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800/50">
                      <div className="flex items-center space-x-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                        <span className="text-sm font-semibold text-slate-300">Available</span>
                      </div>
                      <span className="text-sm font-bold text-emerald-400">{data.vehicle_status.available}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800/50">
                      <div className="flex items-center space-x-2">
                        <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                        <span className="text-sm font-semibold text-slate-300">On Trip</span>
                      </div>
                      <span className="text-sm font-bold text-blue-400">{data.vehicle_status.on_trip}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800/50">
                      <div className="flex items-center space-x-2">
                        <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                        <span className="text-sm font-semibold text-slate-300">In Shop</span>
                      </div>
                      <span className="text-sm font-bold text-amber-500">{data.vehicle_status.in_shop}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800/50">
                      <div className="flex items-center space-x-2">
                        <span className="h-2 w-2 rounded-full bg-red-500"></span>
                        <span className="text-sm font-semibold text-slate-300">Retired</span>
                      </div>
                      <span className="text-sm font-bold text-red-400">{data.vehicle_status.retired}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
