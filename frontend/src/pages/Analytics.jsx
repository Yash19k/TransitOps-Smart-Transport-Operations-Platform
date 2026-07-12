import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import analyticsService from '../api/analyticsService';

export default function Analytics() {
  const { user, logout } = useAuth();
  
  // Data State
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  const navItems = [
    { name: 'Dashboard', active: false, icon: '📊', path: '/dashboard' },
    { name: 'Fleet', active: false, icon: '🚚', path: '/fleet' },
    { name: 'Drivers', active: false, icon: '👤', path: '/drivers' },
    { name: 'Trips', active: false, icon: '✈️', path: '/trips' },
    { name: 'Maintenance', active: false, icon: '🔧', path: '/maintenance' },
    { name: 'Fuel & Expenses', active: false, icon: '💳', path: '/finance' },
    { name: 'Analytics', active: true, icon: '📈', path: '/analytics' },
    { name: 'Settings', active: false, icon: '⚙️', path: '/settings' },
  ];

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await analyticsService.getAnalytics();
      setData(response);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch analytics metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const blob = await analyticsService.exportCSV();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'analytics.csv');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      console.error(err);
      alert('Failed to export CSV report.');
    } finally {
      setExporting(false);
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
          <div className="flex items-center justify-end space-x-4">
            <button
              onClick={handleExportCSV}
              disabled={exporting || loading || !data}
              className="bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/10"
            >
              {exporting ? 'Exporting...' : 'Export CSV'}
            </button>
            <div className="md:hidden">
              <button
                onClick={logout}
                className="text-xs font-bold text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg bg-red-500/10 cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Reports & Analytics</h2>
            <p className="text-slate-400 text-sm mt-1">Review core operations, fleet ROI performance, and cost distributions</p>
          </div>

          {error && (
            <div className="bg-red-950/40 border border-red-500/30 text-red-200 p-6 rounded-2xl text-center space-y-3">
              <p className="text-sm font-semibold">{error}</p>
              <button
                onClick={fetchAnalytics}
                className="bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs px-4 py-2 rounded-xl font-bold border border-red-500/30 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {loading && !data ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-400"></div>
              <p className="text-slate-400 text-sm">Computing analytics metrics...</p>
            </div>
          ) : (
            data && (
              <div className="space-y-8">
                {/* KPI Metrics cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Fuel Efficiency */}
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col justify-between h-36">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Fuel Efficiency</span>
                    <div className="space-y-1">
                      <p className="text-2xl font-extrabold text-slate-100">{data.fuel_efficiency.toFixed(2)}</p>
                      <p className="text-[10px] text-slate-500">km/L (Fleet average)</p>
                    </div>
                  </div>

                  {/* Fleet Utilization */}
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col justify-between h-36">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Fleet Utilization</span>
                    <div className="space-y-1">
                      <p className="text-2xl font-extrabold text-slate-100">{data.fleet_utilization.toFixed(2)}%</p>
                      <p className="text-[10px] text-slate-500">Vehicles on trip / active</p>
                    </div>
                  </div>

                  {/* Operational Cost */}
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col justify-between h-36">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Operational Cost</span>
                    <div className="space-y-1">
                      <p className="text-2xl font-extrabold text-emerald-400">₹{data.operational_cost.toLocaleString()}</p>
                      <p className="text-[10px] text-slate-500">Fuel cost + Maintenance</p>
                    </div>
                  </div>

                  {/* Vehicle ROI */}
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col justify-between h-36">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Vehicle ROI</span>
                    <div className="space-y-1">
                      <p className={`text-2xl font-extrabold ${data.vehicle_roi >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {data.vehicle_roi.toFixed(2)}%
                      </p>
                      <p className="text-[10px] text-slate-500">Net Return / Acquisition cost</p>
                    </div>
                  </div>
                </div>

                {/* Subsections Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                  {/* Top Costliest Vehicles table */}
                  <div className="xl:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-100">Top Costliest Vehicles</h3>
                      <p className="text-xs text-slate-400 mt-1">Top 5 vehicles ordered by combined fuel and maintenance cost</p>
                    </div>

                    {data.top_costliest_vehicles.length === 0 ? (
                      <div className="py-10 text-center text-slate-500 text-xs">No cost records found.</div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                              <th className="py-3 px-4">Vehicle</th>
                              <th className="py-3 px-4 text-right">Fuel Cost</th>
                              <th className="py-3 px-4 text-right">Maintenance Cost</th>
                              <th className="py-3 px-4 text-right font-black">Total Cost</th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.top_costliest_vehicles.map((v) => (
                              <tr key={v.vehicle} className="border-b border-slate-850 hover:bg-slate-950/40">
                                <td className="py-3 px-4 font-semibold text-slate-200">{v.vehicle_name} ({v.vehicle_registration})</td>
                                <td className="py-3 px-4 text-right text-slate-350">₹{v.fuel_cost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                                <td className="py-3 px-4 text-right text-slate-350">₹{v.maintenance_cost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                                <td className="py-3 px-4 text-right text-emerald-400 font-extrabold">₹{v.total_cost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Monthly Revenue section */}
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-100">Monthly Revenue</h3>
                      <p className="text-xs text-slate-400 mt-1">Timeline analysis of transport earnings</p>
                    </div>

                    <div className="bg-slate-950 border border-slate-850/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center h-48 text-slate-500">
                      <span className="text-3xl mb-3">📅</span>
                      <p className="text-xs leading-relaxed max-w-xs">
                        Monthly revenue unavailable because trip completion dates are not stored.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </main>
    </div>
  );
}
