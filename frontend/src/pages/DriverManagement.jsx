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
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800">Driver Registry</h2>
          <p className="text-slate-500 text-sm mt-0.5">Manage driver records, credentials, and safety ratings</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 bg-white/40 backdrop-blur-md border border-slate-200/50 p-2 rounded-xl">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 px-1">Status</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="select-filter">
              <option value="All">All Statuses</option><option value="Available">Available</option><option value="On Trip">On Trip</option><option value="Off Duty">Off Duty</option><option value="Suspended">Suspended</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 px-1">Category</label>
            <select value={licenseFilter} onChange={(e) => setLicenseFilter(e.target.value)} className="select-filter">
              <option value="All">All Categories</option><option value="LMV">LMV</option><option value="HMV">HMV</option>
            </select>
          </div>
          {isSafetyOfficer && (
            <div className="self-end px-1">
              <button onClick={handleOpenCreate} className="btn-primary py-2 text-xs font-bold">+ Add Driver</button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-blue-50/55 border border-blue-200/60 p-3.5 rounded-2xl text-xs text-slate-600 flex items-center space-x-2">
        <span>ℹ️</span>
        <span><strong className="text-slate-700 font-bold">Rule:</strong> Expired license or Suspended status → blocked from trip assignment.</span>
      </div>

      {loading && drivers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
          <p className="text-slate-500 text-sm">Loading driver profiles...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 p-6 rounded-2xl text-center space-y-3">
          <p className="text-sm font-semibold">{error}</p>
          <button onClick={fetchDrivers} className="btn-danger">Retry</button>
        </div>
      ) : drivers.length === 0 ? (
        <div className="card p-16 text-center text-slate-400 text-sm">No drivers found matching criteria.</div>
      ) : (
        <div className="table-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[750px]">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 text-xs font-bold uppercase bg-slate-50/50">
                  <th className="py-4 px-6">Driver</th>
                  <th className="py-4 px-6">License Number</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Expiry Date</th>
                  <th className="py-4 px-6">Contact</th>
                  <th className="py-4 px-6">Safety Score</th>
                  <th className="py-4 px-6">Status</th>
                  {isSafetyOfficer && <th className="py-4 px-6 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {drivers.map((d) => (
                  <tr key={d.id} className="border-b border-slate-100/60 hover:bg-slate-50/40 transition">
                    <td className="py-4 px-6 font-bold text-slate-700">{d.name}</td>
                    <td className="py-4 px-6 text-blue-600 font-semibold">{d.license_number}</td>
                    <td className="py-4 px-6 text-slate-500 font-semibold">{d.license_category}</td>
                    <td className="py-4 px-6">
                      <span className="font-semibold text-slate-600">{d.license_expiry_date}</span>
                      {!d.license_valid && (
                        <span className="ml-2 inline-block bg-rose-50 border border-rose-200 text-rose-600 text-[10px] font-bold px-2 py-0.5 rounded-lg uppercase tracking-wider">Expired</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-slate-500">{d.contact_number}</td>
                    <td className="py-4 px-6 font-bold">
                      <div className="flex items-center space-x-2">
                        <span className={d.safety_score >= 90 ? 'text-emerald-600' : d.safety_score >= 80 ? 'text-amber-600' : 'text-rose-600'}>
                          {d.safety_score}%
                        </span>
                        <div className="w-12 bg-slate-100 rounded-full h-1.5 overflow-hidden hidden sm:block">
                          <div className={`h-full rounded-full ${d.safety_score >= 90 ? 'bg-emerald-500' : d.safety_score >= 80 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${d.safety_score}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        d.status === 'Available' ? 'badge-available' :
                        d.status === 'On Trip' ? 'badge-on-trip' :
                        d.status === 'Off Duty' ? 'badge-off-duty' :
                        'badge-suspended'
                      }`}>{d.status}</span>
                    </td>
                    {isSafetyOfficer && (
                      <td className="py-4 px-6 text-right space-x-2">
                        <button onClick={() => handleOpenEdit(d)} className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-xl transition cursor-pointer">Edit</button>
                        <button onClick={() => handleDelete(d.id, d.name)} className="btn-danger">Delete</button>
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
        <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200/80 rounded-3xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-lg font-bold text-slate-800">{modalMode === 'create' ? 'Register Driver' : 'Edit Driver Info'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 text-sm font-semibold text-slate-700">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-455 uppercase tracking-wider mb-1">Driver Name *</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-field" required />
                  {formErrors.name && <span className="text-rose-500 text-xs mt-1 block font-medium">{formErrors.name[0]}</span>}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-455 uppercase tracking-wider mb-1">License Number *</label>
                  <input type="text" value={licenseNo} onChange={(e) => setLicenseNo(e.target.value)} className="input-field" required />
                  {formErrors.license_number && <span className="text-rose-500 text-xs mt-1 block font-medium">{formErrors.license_number[0]}</span>}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-455 uppercase tracking-wider mb-1">License Category *</label>
                  <select value={licenseCat} onChange={(e) => setLicenseCat(e.target.value)} className="select-field">
                    <option value="LMV">LMV</option><option value="HMV">HMV</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-455 uppercase tracking-wider mb-1">License Expiry Date *</label>
                  <input type="date" value={licenseExpiry} onChange={(e) => setLicenseExpiry(e.target.value)} className="input-field" required />
                  {formErrors.license_expiry_date && <span className="text-rose-500 text-xs mt-1 block font-medium">{formErrors.license_expiry_date[0]}</span>}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-455 uppercase tracking-wider mb-1">Contact Number *</label>
                  <input type="text" value={contactNo} onChange={(e) => setContactNo(e.target.value)} className="input-field" required />
                  {formErrors.contact_number && <span className="text-rose-500 text-xs mt-1 block font-medium">{formErrors.contact_number[0]}</span>}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-455 uppercase tracking-wider mb-1">Safety Score (%) *</label>
                  <input type="number" value={safetyScore} onChange={(e) => setSafetyScore(e.target.value)} className="input-field" required />
                  {formErrors.safety_score && <span className="text-rose-500 text-xs mt-1 block font-medium">{formErrors.safety_score[0]}</span>}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-455 uppercase tracking-wider mb-1">Status *</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="select-field">
                  <option value="Available">Available</option><option value="On Trip">On Trip</option><option value="Off Duty">Off Duty</option><option value="Suspended">Suspended</option>
                </select>
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
