import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import driverService from '../api/driverService';
import AppShell from '../components/layout/AppShell';

export default function DriverManagement() {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [licenseFilter, setLicenseFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingId, setEditingId] = useState(null);

  const [name, setName] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [licenseCat, setLicenseCat] = useState('LMV');
  const [licenseExpiry, setLicenseExpiry] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [safetyScore, setSafetyScore] = useState('');
  const [status, setStatus] = useState('Available');
  const [formErrors, setFormErrors] = useState({});

  const isSafetyOfficer = user?.role === 'Safety Officer';

  const fetchDrivers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await driverService.list({
        status: statusFilter,
        license_category: licenseFilter,
        search: searchQuery,
      });
      setDrivers(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch driver profiles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, [statusFilter, licenseFilter, searchQuery]);

  const resetForm = () => {
    setName(''); setLicenseNo(''); setLicenseCat('LMV'); setLicenseExpiry('');
    setContactNo(''); setSafetyScore(''); setStatus('Available'); setFormErrors({});
  };

  const handleOpenCreate = () => { resetForm(); setModalMode('create'); setShowModal(true); };

  const handleOpenEdit = (driver) => {
    setFormErrors({}); setEditingId(driver.id); setName(driver.name);
    setLicenseNo(driver.license_number); setLicenseCat(driver.license_category);
    setLicenseExpiry(driver.license_expiry_date); setContactNo(driver.contact_number);
    setSafetyScore(driver.safety_score); setStatus(driver.status);
    setModalMode('edit'); setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormErrors({});
    const payload = {
      name, license_number: licenseNo, license_category: licenseCat,
      license_expiry_date: licenseExpiry, contact_number: contactNo,
      safety_score: parseFloat(safetyScore), status,
    };
    try {
      if (modalMode === 'create') { await driverService.create(payload); }
      else { await driverService.update(editingId, payload); }
      setShowModal(false); fetchDrivers();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) { setFormErrors(err.response.data); }
      else { alert('An unexpected error occurred.'); }
    }
  };

  const handleDelete = async (id, driverName) => {
    if (confirm(`Are you sure you want to delete driver ${driverName}?`)) {
      try { await driverService.delete(id); fetchDrivers(); }
      catch (err) { console.error(err); alert('Failed to delete driver profile.'); }
    }
  };

  return (
    <AppShell title="Driver Management" showSearch searchPlaceholder="Search by driver name or license..." searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Driver Management</h2>
          <p className="text-slate-400 text-sm mt-1">Manage driver records, credentials, and safety ratings</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Status</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer">
              <option value="All">All Statuses</option><option value="Available">Available</option><option value="On Trip">On Trip</option><option value="Off Duty">Off Duty</option><option value="Suspended">Suspended</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Category</label>
            <select value={licenseFilter} onChange={(e) => setLicenseFilter(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer">
              <option value="All">All Categories</option><option value="LMV">LMV</option><option value="HMV">HMV</option>
            </select>
          </div>
          {isSafetyOfficer && (
            <div className="self-end">
              <button onClick={handleOpenCreate} className="bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition cursor-pointer shadow-lg shadow-emerald-500/10">+ Add Driver</button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 p-3.5 rounded-xl text-xs text-slate-400">
        ℹ️ <span className="font-semibold text-slate-300">Rule:</span> Expired license or Suspended status → blocked from trip assignment.
      </div>

      {loading && drivers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-400"></div>
          <p className="text-slate-400 text-sm">Loading driver profiles...</p>
        </div>
      ) : error ? (
        <div className="bg-red-950/40 border border-red-500/30 text-red-200 p-6 rounded-2xl text-center space-y-3">
          <p className="text-sm font-semibold">{error}</p>
          <button onClick={fetchDrivers} className="bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs px-4 py-2 rounded-xl font-bold border border-red-500/30 cursor-pointer">Retry</button>
        </div>
      ) : drivers.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center text-slate-500 text-sm">No drivers found matching criteria.</div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[750px]">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 text-xs font-bold uppercase bg-slate-900/40">
                  <th className="py-4 px-6">Driver</th><th className="py-4 px-6">License Number</th><th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Expiry Date</th><th className="py-4 px-6">Contact</th><th className="py-4 px-6">Safety Score</th>
                  <th className="py-4 px-6">Status</th>{isSafetyOfficer && <th className="py-4 px-6 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {drivers.map((d) => (
                  <tr key={d.id} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition">
                    <td className="py-4 px-6 font-bold">{d.name}</td>
                    <td className="py-4 px-6 text-slate-300 font-semibold">{d.license_number}</td>
                    <td className="py-4 px-6 text-slate-300">{d.license_category}</td>
                    <td className="py-4 px-6">
                      <span className="font-semibold">{d.license_expiry_date}</span>
                      {!d.license_valid && (
                        <span className="ml-2 inline-block bg-red-950/60 border border-red-500/30 text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">Expired</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-slate-400">{d.contact_number}</td>
                    <td className="py-4 px-6 text-slate-300 font-bold">{d.safety_score}%</td>
                    <td className="py-4 px-6">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        d.status === 'Available' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/20' :
                        d.status === 'On Trip' ? 'bg-blue-950 text-blue-300 border border-blue-500/20' :
                        d.status === 'Off Duty' ? 'bg-slate-800 text-slate-400' :
                        'bg-red-950 text-red-300 border border-red-500/20'
                      }`}>{d.status}</span>
                    </td>
                    {isSafetyOfficer && (
                      <td className="py-4 px-6 text-right space-x-2">
                        <button onClick={() => handleOpenEdit(d)} className="text-xs font-bold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 px-2.5 py-1 rounded-lg transition cursor-pointer">Edit</button>
                        <button onClick={() => handleDelete(d.id, d.name)} className="text-xs font-bold text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 px-2.5 py-1 rounded-lg transition cursor-pointer">Delete</button>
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
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center sticky top-0 bg-slate-900 z-10">
              <h3 className="text-lg font-bold">{modalMode === 'create' ? 'Register Driver' : 'Edit Driver Info'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-200 text-lg cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Driver Name *</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none" required />
                  {formErrors.name && <span className="text-red-400 text-xs mt-1 block">{formErrors.name[0]}</span>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">License Number *</label>
                  <input type="text" value={licenseNo} onChange={(e) => setLicenseNo(e.target.value)} className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none" required />
                  {formErrors.license_number && <span className="text-red-400 text-xs mt-1 block">{formErrors.license_number[0]}</span>}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">License Category *</label>
                  <select value={licenseCat} onChange={(e) => setLicenseCat(e.target.value)} className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none cursor-pointer">
                    <option value="LMV">LMV</option><option value="HMV">HMV</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">License Expiry Date *</label>
                  <input type="date" value={licenseExpiry} onChange={(e) => setLicenseExpiry(e.target.value)} className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none" required />
                  {formErrors.license_expiry_date && <span className="text-red-400 text-xs mt-1 block">{formErrors.license_expiry_date[0]}</span>}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Contact Number *</label>
                  <input type="text" value={contactNo} onChange={(e) => setContactNo(e.target.value)} className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none" required />
                  {formErrors.contact_number && <span className="text-red-400 text-xs mt-1 block">{formErrors.contact_number[0]}</span>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Safety Score (%) *</label>
                  <input type="number" value={safetyScore} onChange={(e) => setSafetyScore(e.target.value)} className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none" required />
                  {formErrors.safety_score && <span className="text-red-400 text-xs mt-1 block">{formErrors.safety_score[0]}</span>}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Status *</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3.5 py-2 transition outline-none cursor-pointer">
                  <option value="Available">Available</option><option value="On Trip">On Trip</option><option value="Off Duty">Off Duty</option><option value="Suspended">Suspended</option>
                </select>
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
                <button type="button" onClick={() => setShowModal(false)} className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl font-bold transition cursor-pointer">Cancel</button>
                <button type="submit" className="bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 px-5 py-2.5 rounded-xl font-bold transition cursor-pointer shadow-lg shadow-emerald-500/10">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
