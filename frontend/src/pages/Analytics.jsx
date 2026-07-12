import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import analyticsService from '../api/analyticsService';
import AppShell from '../components/layout/AppShell';

export default function Analytics() {
  const { user } = useAuth();
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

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
    <AppShell title="Reports & Analytics">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800">Reports & Analytics</h2>
          <p className="text-slate-500 text-sm mt-0.5">Review core operations, fleet ROI performance, and cost distributions</p>
        </div>
        <button
          onClick={handleExportCSV}
          disabled={exporting || loading || !data}
          className="btn-secondary py-2 text-xs font-bold border border-slate-350 self-start sm:self-center shrink-0"
        >
          {exporting ? 'Exporting...' : 'Export CSV Report'}
        </button>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 p-6 rounded-2xl text-center space-y-3">
          <p className="text-sm font-semibold">{error}</p>
          <button onClick={fetchAnalytics} className="btn-danger">Retry</button>
        </div>
      )}

      {loading && !data ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-slate-500 text-sm">Computing analytics metrics...</p>
        </div>
      ) : (
        data && (
          <div className="space-y-8">
            {/* KPI Metrics cards with premium gradient accents */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Card 1: Fuel Efficiency (sky blue gradient) */}
              <div className="card p-6 flex flex-col justify-between h-36 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #E5F4FF 0%, #D2EBFF 100%)', borderColor: '#B6DBFF' }}>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Fuel Efficiency</span>
                <div className="space-y-0.5">
                  <p className="text-3xl font-black text-slate-800">{data.fuel_efficiency.toFixed(2)}</p>
                  <p className="text-[10px] text-slate-500 font-bold">km/L (Fleet average)</p>
                </div>
              </div>

              {/* Card 2: Fleet Utilization (bright blue gradient) */}
              <div className="card p-6 flex flex-col justify-between h-36 relative overflow-hidden text-white" style={{ background: 'linear-gradient(135deg, #3CA7FF 0%, #168BFF 100%)', border: 'none' }}>
                <div className="absolute inset-0 pointer-events-none" style={{
                  background: 'radial-gradient(circle at 75% 25%, rgba(255, 255, 255, 0.25) 0%, transparent 60%)'
                }} />
                <span className="text-xs font-bold text-blue-100 uppercase tracking-wider relative z-10">Fleet Utilization</span>
                <div className="space-y-0.5 relative z-10">
                  <p className="text-3xl font-black">{data.fleet_utilization.toFixed(2)}%</p>
                  <p className="text-[10px] text-blue-100 font-semibold">Active vehicles on transit</p>
                </div>
              </div>

              {/* Card 3: Operational Cost (white card with blue accent border) */}
              <div className="card p-6 flex flex-col justify-between h-36 border-l-4 border-l-blue-500">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Operational Cost</span>
                <div className="space-y-0.5">
                  <p className="text-3xl font-black text-slate-800">₹{data.operational_cost.toLocaleString()}</p>
                  <p className="text-[10px] text-slate-500 font-bold">Fuel & maintenance combined</p>
                </div>
              </div>

              {/* Card 4: Vehicle ROI (soft blue-violet gradient) */}
              <div className="card p-6 flex flex-col justify-between h-36 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)', borderColor: '#C7D2FE' }}>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Vehicle ROI</span>
                <div className="space-y-0.5">
                  <p className={`text-3xl font-black ${data.vehicle_roi >= 0 ? 'text-indigo-700' : 'text-rose-600'}`}>
                    {data.vehicle_roi.toFixed(2)}%
                  </p>
                  <p className="text-[10px] text-slate-500 font-bold">Net return vs acquisition cost</p>
                </div>
              </div>
            </div>

            {/* Subsections Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              <div className="xl:col-span-2 table-card p-6 space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Top Costliest Vehicles</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Top 5 vehicles ordered by combined fuel and maintenance cost</p>
                </div>
                {data.top_costliest_vehicles.length === 0 ? (
                  <div className="py-10 text-center text-slate-400 text-xs">No cost records found.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse min-w-[500px]">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-bold bg-slate-50/50">
                          <th className="py-3 px-4">Vehicle</th><th className="py-3 px-4 text-right">Fuel Cost</th><th className="py-3 px-4 text-right">Maintenance Cost</th><th className="py-3 px-4 text-right font-black">Total Cost</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.top_costliest_vehicles.map((v) => (
                          <tr key={v.vehicle} className="border-b border-slate-100/60 hover:bg-slate-50/40">
                            <td className="py-3 px-4 font-semibold text-slate-700">{v.vehicle_name} ({v.vehicle_registration})</td>
                            <td className="py-3 px-4 text-right text-slate-600">₹{v.fuel_cost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                            <td className="py-3 px-4 text-right text-slate-600">₹{v.maintenance_cost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                            <td className="py-3 px-4 text-right text-blue-600 font-extrabold text-sm">₹{v.total_cost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Redesigned Monthly Revenue Empty State */}
              <div className="card p-6 space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Monthly Revenue</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Timeline analysis of transport earnings</p>
                </div>
                <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-6 flex flex-col items-center justify-center text-center h-48 text-slate-400">
                  <span className="text-3xl mb-2.5">📅</span>
                  <p className="text-xs leading-normal max-w-xs font-semibold text-slate-500">
                    Monthly revenue timeline is currently unavailable because trip completion dates are not stored.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )
      )}
    </AppShell>
  );
}
