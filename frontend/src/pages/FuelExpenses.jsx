import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import financeService from '../api/financeService';
import apiClient from '../api/apiClient';

export default function FuelExpenses() {
  const { user, logout } = useAuth();
  
  // Tab State
  const [activeTab, setActiveTab] = useState('fuel'); // 'fuel', 'expenses', 'operational'

  // Data State
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [operationalCosts, setOperationalCosts] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State - Log Fuel
  const [fuelVehicleId, setFuelVehicleId] = useState('');
  const [fuelLiters, setFuelLiters] = useState('');
  const [fuelCost, setFuelCost] = useState('');
  const [fuelDate, setFuelDate] = useState(new Date().toISOString().split('T')[0]);
  const [fuelFormErrors, setFuelFormErrors] = useState({});

  // Form State - Add Expense
  const [expenseVehicleId, setExpenseVehicleId] = useState('');
  const [expenseType, setExpenseType] = useState('Toll');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [expenseFormErrors, setExpenseFormErrors] = useState({});

  const isFinancialAnalyst = user?.role === 'Financial Analyst';

  const navItems = [
    { name: 'Dashboard', active: false, icon: '📊', path: '/dashboard' },
    { name: 'Fleet', active: false, icon: '🚚', path: '/fleet' },
    { name: 'Drivers', active: false, icon: '👤', path: '/drivers' },
    { name: 'Trips', active: false, icon: '✈️', path: '/trips' },
    { name: 'Maintenance', active: false, icon: '🔧', path: '/maintenance' },
    { name: 'Fuel & Expenses', active: true, icon: '💳', path: '/finance' },
    { name: 'Analytics', active: false, icon: '📈', path: '/analytics' },
    { name: 'Settings', active: false, icon: '⚙️', path: '/settings' },
  ];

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

    const payload = {
      vehicle: parseInt(fuelVehicleId),
      liters: parseFloat(fuelLiters),
      cost: parseFloat(fuelCost),
      date: fuelDate,
    };

    try {
      await financeService.createFuelLog(payload);
      setFuelVehicleId('');
      setFuelLiters('');
      setFuelCost('');
      setFuelDate(new Date().toISOString().split('T')[0]);
      
      // Refetch fuel logs and operational costs as required
      const [fuelData, opCostsData] = await Promise.all([
        financeService.listFuelLogs(),
        financeService.getOperationalCosts(),
      ]);
      setFuelLogs(fuelData);
      setOperationalCosts(opCostsData);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        setFuelFormErrors(err.response.data);
      } else {
        alert('Failed to log fuel entry.');
      }
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setExpenseFormErrors({});

    const payload = {
      vehicle: parseInt(expenseVehicleId),
      expense_type: expenseType,
      amount: parseFloat(expenseAmount),
      date: expenseDate,
    };

    try {
      await financeService.createExpense(payload);
      setExpenseVehicleId('');
      setExpenseAmount('');
      setExpenseDate(new Date().toISOString().split('T')[0]);

      // Refetch expenses as required
      const expensesData = await financeService.listExpenses();
      setExpenses(expensesData);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        setExpenseFormErrors(err.response.data);
      } else {
        alert('Failed to add expense entry.');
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
            <h2 className="text-3xl font-extrabold tracking-tight">Finance Workspace</h2>
            <p className="text-slate-400 text-sm mt-1">Log fuel additions, track business expenses, and view vehicle operational costs</p>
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

          {loading && fuelLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-400"></div>
              <p className="text-slate-400 text-sm">Loading Financial Workspace...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
              {/* Left Column: Logging Forms (Financial Analyst Only) */}
              <div className="space-y-6">
                {isFinancialAnalyst ? (
                  <>
                    {/* Log Fuel Card */}
                    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
                      <div>
                        <h3 className="text-base font-bold text-slate-100">Log Fuel Fill</h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">Submit new fuel acquisition entry</p>
                      </div>

                      <form onSubmit={handleLogFuel} className="space-y-3.5 text-xs font-semibold">
                        <div>
                          <label className="block text-slate-400 mb-1">Select Vehicle *</label>
                          <select
                            value={fuelVehicleId}
                            onChange={(e) => setFuelVehicleId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-300 outline-none cursor-pointer"
                            required
                          >
                            <option value="">Select vehicle...</option>
                            {vehicles.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.name_model} ({v.registration_number})
                              </option>
                            ))}
                          </select>
                          {fuelFormErrors.vehicle && (
                            <span className="text-red-400 text-[10px] mt-1 block">{fuelFormErrors.vehicle[0]}</span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-slate-400 mb-1">Liters *</label>
                            <input
                              type="number"
                              step="0.01"
                              value={fuelLiters}
                              onChange={(e) => setFuelLiters(e.target.value)}
                              placeholder="Liters"
                              className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-300 outline-none"
                              required
                            />
                            {fuelFormErrors.liters && (
                              <span className="text-red-400 text-[10px] mt-1 block">{fuelFormErrors.liters[0]}</span>
                            )}
                          </div>
                          <div>
                            <label className="block text-slate-400 mb-1">Cost (INR) *</label>
                            <input
                              type="number"
                              step="0.01"
                              value={fuelCost}
                              onChange={(e) => setFuelCost(e.target.value)}
                              placeholder="Cost"
                              className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-300 outline-none"
                              required
                            />
                            {fuelFormErrors.cost && (
                              <span className="text-red-400 text-[10px] mt-1 block">{fuelFormErrors.cost[0]}</span>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="block text-slate-400 mb-1">Date *</label>
                          <input
                            type="date"
                            value={fuelDate}
                            onChange={(e) => setFuelDate(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-350 outline-none"
                            required
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-955 text-slate-950 py-2.5 rounded-xl transition font-bold text-xs cursor-pointer shadow-lg shadow-emerald-500/10"
                        >
                          Log Fuel
                        </button>
                      </form>
                    </div>

                    {/* Add Expense Card */}
                    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
                      <div>
                        <h3 className="text-base font-bold text-slate-100">Add Expense</h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">Submit new operational expense entry</p>
                      </div>

                      <form onSubmit={handleAddExpense} className="space-y-3.5 text-xs font-semibold">
                        <div>
                          <label className="block text-slate-400 mb-1">Select Vehicle *</label>
                          <select
                            value={expenseVehicleId}
                            onChange={(e) => setExpenseVehicleId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-300 outline-none cursor-pointer"
                            required
                          >
                            <option value="">Select vehicle...</option>
                            {vehicles.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.name_model} ({v.registration_number})
                              </option>
                            ))}
                          </select>
                          {expenseFormErrors.vehicle && (
                            <span className="text-red-400 text-[10px] mt-1 block">{expenseFormErrors.vehicle[0]}</span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-slate-400 mb-1">Expense Type *</label>
                            <select
                              value={expenseType}
                              onChange={(e) => setExpenseType(e.target.value)}
                              className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-300 outline-none cursor-pointer"
                              required
                            >
                              <option value="Toll">Toll</option>
                              <option value="Maintenance">Maintenance</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-slate-400 mb-1">Amount (INR) *</label>
                            <input
                              type="number"
                              step="0.01"
                              value={expenseAmount}
                              onChange={(e) => setExpenseAmount(e.target.value)}
                              placeholder="Amount"
                              className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-300 outline-none"
                              required
                            />
                            {expenseFormErrors.amount && (
                              <span className="text-red-400 text-[10px] mt-1 block">{expenseFormErrors.amount[0]}</span>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="block text-slate-400 mb-1">Date *</label>
                          <input
                            type="date"
                            value={expenseDate}
                            onChange={(e) => setExpenseDate(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-350 outline-none"
                            required
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-955 text-slate-955 text-slate-950 py-2.5 rounded-xl transition font-bold text-xs cursor-pointer shadow-lg shadow-emerald-500/10"
                        >
                          Add Expense
                        </button>
                      </form>
                    </div>
                  </>
                ) : (
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-slate-500 text-center text-xs py-10 leading-relaxed">
                    Financial Analyst credentials are required to log fuel additions or expenses.
                  </div>
                )}
              </div>

              {/* Right Columns: Tabbed Lists */}
              <div className="xl:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
                {/* Tab Header */}
                <div className="flex border-b border-slate-800">
                  <button
                    onClick={() => setActiveTab('fuel')}
                    className={`px-4 py-2 text-xs font-bold transition border-b-2 cursor-pointer ${
                      activeTab === 'fuel'
                        ? 'border-emerald-400 text-emerald-450'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Fuel Logs
                  </button>
                  <button
                    onClick={() => setActiveTab('expenses')}
                    className={`px-4 py-2 text-xs font-bold transition border-b-2 cursor-pointer ${
                      activeTab === 'expenses'
                        ? 'border-emerald-400 text-emerald-450'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Expenses
                  </button>
                  <button
                    onClick={() => setActiveTab('operational')}
                    className={`px-4 py-2 text-xs font-bold transition border-b-2 cursor-pointer ${
                      activeTab === 'operational'
                        ? 'border-emerald-400 text-emerald-450'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Operational Costs
                  </button>
                </div>

                {/* Tab Content */}
                {activeTab === 'fuel' && (
                  <div>
                    {fuelLogs.length === 0 ? (
                      <div className="py-20 text-center text-slate-500 text-sm">No fuel logs registered.</div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                              <th className="py-3 px-4">Vehicle</th>
                              <th className="py-3 px-4">Date</th>
                              <th className="py-3 px-4 text-right">Liters (L)</th>
                              <th className="py-3 px-4 text-right">Cost (INR)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {fuelLogs.map((log) => (
                              <tr key={log.id} className="border-b border-slate-850 hover:bg-slate-950/40">
                                <td className="py-3 px-4 font-semibold text-slate-200">{log.vehicle_name} ({log.vehicle_registration})</td>
                                <td className="py-3 px-4 text-slate-400">{log.date}</td>
                                <td className="py-3 px-4 text-right text-slate-300">{parseFloat(log.liters).toLocaleString()}</td>
                                <td className="py-3 px-4 text-right text-emerald-400">₹{parseFloat(log.cost).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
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
                      <div className="py-20 text-center text-slate-500 text-sm">No operational expenses logged.</div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                              <th className="py-3 px-4">Vehicle</th>
                              <th className="py-3 px-4">Type</th>
                              <th className="py-3 px-4 text-right">Amount (INR)</th>
                              <th className="py-3 px-4">Date</th>
                            </tr>
                          </thead>
                          <tbody>
                            {expenses.map((exp) => (
                              <tr key={exp.id} className="border-b border-slate-850 hover:bg-slate-950/40">
                                <td className="py-3 px-4 font-semibold text-slate-200">{exp.vehicle_name} ({exp.vehicle_registration})</td>
                                <td className="py-3 px-4 text-slate-300">
                                  <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                    exp.expense_type === 'Toll' ? 'bg-indigo-950 text-indigo-300 border border-indigo-500/20' :
                                    exp.expense_type === 'Maintenance' ? 'bg-amber-955 bg-amber-950 text-amber-300 border border-amber-500/20' :
                                    'bg-slate-850 text-slate-350 border border-slate-700/50'
                                  }`}>
                                    {exp.expense_type}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-right text-emerald-400 font-medium">₹{parseFloat(exp.amount).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                                <td className="py-3 px-4 text-slate-400">{exp.date}</td>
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
                      <div className="py-20 text-center text-slate-500 text-sm">No operational cost statistics calculated.</div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                              <th className="py-3 px-4">Vehicle</th>
                              <th className="py-3 px-4 text-right">Fuel Cost</th>
                              <th className="py-3 px-4 text-right">Maintenance Cost</th>
                              <th className="py-3 px-4 text-right font-black">Total Operational Cost</th>
                            </tr>
                          </thead>
                          <tbody>
                            {operationalCosts.map((op) => (
                              <tr key={op.vehicle} className="border-b border-slate-850 hover:bg-slate-950/40">
                                <td className="py-3 px-4 font-semibold text-slate-200">{op.vehicle_name} ({op.vehicle_registration})</td>
                                <td className="py-3 px-4 text-right text-slate-350">₹{op.fuel_cost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                                <td className="py-3 px-4 text-right text-slate-350">₹{op.maintenance_cost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                                <td className="py-3 px-4 text-right text-emerald-400 font-extrabold">₹{op.total_operational_cost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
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
        </div>
      </main>
    </div>
  );
}
