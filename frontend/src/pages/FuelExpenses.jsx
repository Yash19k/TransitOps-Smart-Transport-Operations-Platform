import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import financeService from '../api/financeService';
import apiClient from '../api/apiClient';
import AppShell from '../components/layout/AppShell';

export default function FuelExpenses() {
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState('fuel');
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [operationalCosts, setOperationalCosts] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [fuelVehicleId, setFuelVehicleId] = useState('');
  const [fuelLiters, setFuelLiters] = useState('');
  const [fuelCost, setFuelCost] = useState('');
  const [fuelDate, setFuelDate] = useState(new Date().toISOString().split('T')[0]);
  const [fuelFormErrors, setFuelFormErrors] = useState({});

  const [expenseVehicleId, setExpenseVehicleId] = useState('');
  const [expenseType, setExpenseType] = useState('Toll');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [expenseFormErrors, setExpenseFormErrors] = useState({});

  const isFinancialAnalyst = user?.role === 'Financial Analyst';

  const refreshData = async () => {
    setLoading(true);
    setError('');
    try {
      const [fuelData, expensesData, opCostsData, vehiclesData] = await Promise.all([
        financeService.listFuelLogs(),
        financeService.listExpenses(),
        financeService.getOperationalCosts(),
        apiClient.get('/api/vehicles/').then((res) => res.data),
      ]);
      setFuelLogs(fuelData);
      setExpenses(expensesData);
      setOperationalCosts(opCostsData);
      setVehicles(vehiclesData);
    } catch (err) {
      console.error(err);
      setError('Failed to load financial registry data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleLogFuel = async (e) => {
    e.preventDefault();
    setFuelFormErrors({});
    const payload = { vehicle: parseInt(fuelVehicleId), liters: parseFloat(fuelLiters), cost: parseFloat(fuelCost), date: fuelDate };
    try {
      await financeService.createFuelLog(payload);
      setFuelVehicleId(''); setFuelLiters(''); setFuelCost(''); setFuelDate(new Date().toISOString().split('T')[0]);
      const [fuelData, opCostsData] = await Promise.all([financeService.listFuelLogs(), financeService.getOperationalCosts()]);
      setFuelLogs(fuelData); setOperationalCosts(opCostsData);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) { setFuelFormErrors(err.response.data); }
      else { alert('Failed to log fuel entry.'); }
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setExpenseFormErrors({});
    const payload = { vehicle: parseInt(expenseVehicleId), expense_type: expenseType, amount: parseFloat(expenseAmount), date: expenseDate };
    try {
      await financeService.createExpense(payload);
      setExpenseVehicleId(''); setExpenseAmount(''); setExpenseDate(new Date().toISOString().split('T')[0]);
      const expensesData = await financeService.listExpenses();
      setExpenses(expensesData);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) { setExpenseFormErrors(err.response.data); }
      else { alert('Failed to add expense entry.'); }
    }
  };

  return (
    <AppShell title="Fuel & Expenses">
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800">Finance Workspace</h2>
        <p className="text-slate-500 text-sm mt-0.5">Log fuel additions, track business expenses, and view vehicle operational costs</p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 p-6 rounded-2xl text-center space-y-3">
          <p className="text-sm font-semibold">{error}</p>
          <button onClick={refreshData} className="btn-danger">Retry</button>
        </div>
      )}

      {loading && fuelLogs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-slate-500 text-sm">Loading Financial Workspace...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
          {/* Left Column: Logging Forms */}
          <div className="space-y-6">
            {isFinancialAnalyst ? (
              <>
                {/* Log Fuel Card */}
                <div className="card p-6 space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-800">Log Fuel Fill</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Submit new fuel acquisition entry</p>
                  </div>
                  <form onSubmit={handleLogFuel} className="space-y-3.5 text-xs font-semibold text-slate-700">
                    <div>
                      <label className="block text-slate-500 mb-1">Select Vehicle *</label>
                      <select value={fuelVehicleId} onChange={(e) => setFuelVehicleId(e.target.value)} className="select-field" required>
                        <option value="">Select vehicle...</option>
                        {vehicles.map((v) => (<option key={v.id} value={v.id}>{v.name_model} ({v.registration_number})</option>))}
                      </select>
                      {fuelFormErrors.vehicle && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{fuelFormErrors.vehicle[0]}</span>}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-500 mb-1">Liters *</label>
                        <input type="number" step="0.01" value={fuelLiters} onChange={(e) => setFuelLiters(e.target.value)} placeholder="Liters" className="input-field" required />
                        {fuelFormErrors.liters && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{fuelFormErrors.liters[0]}</span>}
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">Cost (INR) *</label>
                        <input type="number" step="0.01" value={fuelCost} onChange={(e) => setFuelCost(e.target.value)} placeholder="Cost" className="input-field" required />
                        {fuelFormErrors.cost && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{fuelFormErrors.cost[0]}</span>}
                      </div>
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Date *</label>
                      <input type="date" value={fuelDate} onChange={(e) => setFuelDate(e.target.value)} className="input-field" required />
                    </div>
                    <button type="submit" className="btn-primary w-full py-2.5 mt-2">Log Fuel</button>
                  </form>
                </div>

                {/* Add Expense Card */}
                <div className="card p-6 space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-800">Add Expense</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Submit new operational expense entry</p>
                  </div>
                  <form onSubmit={handleAddExpense} className="space-y-3.5 text-xs font-semibold text-slate-700">
                    <div>
                      <label className="block text-slate-500 mb-1">Select Vehicle *</label>
                      <select value={expenseVehicleId} onChange={(e) => setExpenseVehicleId(e.target.value)} className="select-field" required>
                        <option value="">Select vehicle...</option>
                        {vehicles.map((v) => (<option key={v.id} value={v.id}>{v.name_model} ({v.registration_number})</option>))}
                      </select>
                      {expenseFormErrors.vehicle && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{expenseFormErrors.vehicle[0]}</span>}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-500 mb-1">Expense Type *</label>
                        <select value={expenseType} onChange={(e) => setExpenseType(e.target.value)} className="select-field" required>
                          <option value="Toll">Toll</option><option value="Maintenance">Maintenance</option><option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">Amount (INR) *</label>
                        <input type="number" step="0.01" value={expenseAmount} onChange={(e) => setExpenseAmount(e.target.value)} placeholder="Amount" className="input-field" required />
                        {expenseFormErrors.amount && <span className="text-rose-500 text-[10px] mt-1 block font-medium">{expenseFormErrors.amount[0]}</span>}
                      </div>
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Date *</label>
                      <input type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} className="input-field" required />
                    </div>
                    <button type="submit" className="btn-primary w-full py-2.5 mt-2">Add Expense</button>
                  </form>
                </div>
              </>
            ) : (
              <div className="card p-6 text-slate-400 text-center text-xs py-10 leading-relaxed">
                Financial Analyst credentials are required to log fuel additions or expenses.
              </div>
            )}
          </div>

          {/* Right Columns: Tabbed Lists */}
          <div className="xl:col-span-2 card p-6 space-y-6">
            <div className="flex border-b border-slate-200 overflow-x-auto p-1 bg-slate-50 rounded-2xl border">
              <button onClick={() => setActiveTab('fuel')} className={`px-4 py-2 text-xs font-bold transition-all rounded-xl cursor-pointer whitespace-nowrap ${activeTab === 'fuel' ? 'bg-white text-blue-600 shadow-sm border border-slate-100' : 'text-slate-500 hover:text-slate-700'}`}>Fuel Logs</button>
              <button onClick={() => setActiveTab('expenses')} className={`px-4 py-2 text-xs font-bold transition-all rounded-xl cursor-pointer whitespace-nowrap ${activeTab === 'expenses' ? 'bg-white text-blue-600 shadow-sm border border-slate-100' : 'text-slate-500 hover:text-slate-700'}`}>Expenses</button>
              <button onClick={() => setActiveTab('operational')} className={`px-4 py-2 text-xs font-bold transition-all rounded-xl cursor-pointer whitespace-nowrap ${activeTab === 'operational' ? 'bg-white text-blue-600 shadow-sm border border-slate-100' : 'text-slate-500 hover:text-slate-700'}`}>Operational Costs</button>
            </div>

            {activeTab === 'fuel' && (
              <div>
                {fuelLogs.length === 0 ? (
                  <div className="py-20 text-center text-slate-400 text-sm">No fuel logs registered.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse min-w-[500px]">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-bold bg-slate-50/50">
                          <th className="py-3 px-4">Vehicle</th><th className="py-3 px-4">Date</th><th className="py-3 px-4 text-right">Liters (L)</th><th className="py-3 px-4 text-right">Cost (INR)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fuelLogs.map((log) => (
                          <tr key={log.id} className="border-b border-slate-100/60 hover:bg-slate-50/40">
                            <td className="py-3 px-4 font-semibold text-slate-700">{log.vehicle_name} ({log.vehicle_registration})</td>
                            <td className="py-3 px-4 text-slate-500">{log.date}</td>
                            <td className="py-3 px-4 text-right text-slate-600 font-semibold">{parseFloat(log.liters).toLocaleString()}</td>
                            <td className="py-3 px-4 text-right text-emerald-600 font-bold">₹{parseFloat(log.cost).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'expenses' && (
              <div>
                {expenses.length === 0 ? (
                  <div className="py-20 text-center text-slate-400 text-sm">No operational expenses logged.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse min-w-[500px]">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-bold bg-slate-50/50">
                          <th className="py-3 px-4">Vehicle</th><th className="py-3 px-4">Type</th><th className="py-3 px-4 text-right">Amount (INR)</th><th className="py-3 px-4">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {expenses.map((exp) => (
                          <tr key={exp.id} className="border-b border-slate-100/60 hover:bg-slate-50/40">
                            <td className="py-3 px-4 font-semibold text-slate-700">{exp.vehicle_name} ({exp.vehicle_registration})</td>
                            <td className="py-3 px-4 text-slate-500">
                              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                                exp.expense_type === 'Toll' ? 'badge-on-trip' :
                                exp.expense_type === 'Maintenance' ? 'badge-in-shop' :
                                'badge-draft'
                              }`}>{exp.expense_type}</span>
                            </td>
                            <td className="py-3 px-4 text-right text-emerald-600 font-bold">₹{parseFloat(exp.amount).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                            <td className="py-3 px-4 text-slate-500">{exp.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'operational' && (
              <div>
                {operationalCosts.length === 0 ? (
                  <div className="py-20 text-center text-slate-400 text-sm">No operational cost statistics calculated.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse min-w-[500px]">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-bold bg-slate-50/50">
                          <th className="py-3 px-4">Vehicle</th><th className="py-3 px-4 text-right">Fuel Cost</th><th className="py-3 px-4 text-right">Maintenance Cost</th><th className="py-3 px-4 text-right font-black">Total Operational Cost</th>
                        </tr>
                      </thead>
                      <tbody>
                        {operationalCosts.map((op) => (
                          <tr key={op.vehicle} className="border-b border-slate-100/60 hover:bg-slate-50/40">
                            <td className="py-3 px-4 font-semibold text-slate-700">{op.vehicle_name} ({op.vehicle_registration})</td>
                            <td className="py-3 px-4 text-right text-slate-600">₹{op.fuel_cost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                            <td className="py-3 px-4 text-right text-slate-600">₹{op.maintenance_cost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                            <td className="py-3 px-4 text-right text-blue-600 font-black text-sm">₹{op.total_operational_cost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
