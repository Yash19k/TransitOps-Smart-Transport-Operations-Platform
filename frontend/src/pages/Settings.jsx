import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import settingsService from '../api/settingsService';
import AppShell from '../components/layout/AppShell';

export default function Settings() {
  const { user, restoreAuth } = useAuth();
  
  const [name, setName] = useState(user?.name || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  const [rbacMatrix, setRbacMatrix] = useState(null);
  const [matrixLoading, setMatrixLoading] = useState(true);
  const [matrixError, setMatrixError] = useState('');

  const fetchRbacMatrix = async () => {
    setMatrixLoading(true);
    setMatrixError('');
    try {
      const data = await settingsService.getRBACMatrix();
      setRbacMatrix(data);
    } catch (err) {
      console.error(err);
      setMatrixError('Failed to load RBAC permissions matrix.');
    } finally {
      setMatrixLoading(false);
    }
  };

  useEffect(() => {
    fetchRbacMatrix();
    if (user?.name) { setName(user.name); }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');
    setProfileLoading(true);

    if (!name || !name.trim()) {
      setProfileError('Name cannot be blank.');
      setProfileLoading(false);
      return;
    }

    try {
      await settingsService.updateProfile({ name });
      setProfileSuccess('Profile changes saved successfully!');
      await restoreAuth();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.error || err.response?.data?.name?.[0] || 'Failed to update profile settings.';
      setProfileError(errMsg);
    } finally {
      setProfileLoading(false);
    }
  };

  const rolesList = ['Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst'];
  const modulesList = ['Fleet', 'Drivers', 'Trips', 'Maintenance', 'Fuel & Expenses', 'Analytics'];

  return (
    <AppShell title="Settings">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight">System Settings</h2>
        <p className="text-slate-400 text-sm mt-1">Manage your operational profile and view role permissions</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
        {/* Profile Settings Form */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-100">User Profile</h3>
            <p className="text-xs text-slate-400 mt-1">Personal profile details and identification</p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs font-semibold">
            <div>
              <label className="block text-slate-400 mb-1">Email (Read-only)</label>
              <input type="email" value={user?.email || ''} disabled className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-500 outline-none cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Assigned Role (Read-only)</label>
              <input type="text" value={user?.role || ''} disabled className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-500 outline-none cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Name *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-200 outline-none" required />
            </div>
            {profileSuccess && (
              <div className="bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-[11px] leading-relaxed">✓ {profileSuccess}</div>
            )}
            {profileError && (
              <div className="bg-red-950/40 border border-red-500/20 text-red-400 p-3 rounded-xl text-[11px] leading-relaxed">⚠️ {profileError}</div>
            )}
            <button type="submit" disabled={profileLoading} className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 py-3 rounded-xl transition font-bold text-xs cursor-pointer shadow-lg shadow-emerald-500/10 disabled:opacity-50 disabled:cursor-not-allowed mt-4">
              {profileLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* RBAC Matrix Table */}
        <div className="xl:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-100">Role-Based Access Matrix</h3>
            <p className="text-xs text-slate-400 mt-1">Platform permission policies associated with roles</p>
          </div>

          {matrixError && (
            <div className="bg-red-950/40 border border-red-500/30 text-red-200 p-6 rounded-2xl text-center space-y-3">
              <p className="text-sm font-semibold">{matrixError}</p>
              <button onClick={fetchRbacMatrix} className="bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs px-4 py-2 rounded-xl font-bold border border-red-500/30 cursor-pointer">Retry</button>
            </div>
          )}

          {matrixLoading && !rbacMatrix ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-400"></div>
              <p className="text-slate-400 text-xs">Fetching RBAC rules...</p>
            </div>
          ) : (
            rbacMatrix && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                      <th className="py-3 px-4">Module</th>
                      {rolesList.map((role) => {
                        const isUserRole = user?.role === role;
                        return (
                          <th key={role} className={`py-3 px-4 text-center transition ${isUserRole ? 'bg-emerald-500/5 text-emerald-400 border-x border-t border-emerald-500/10' : ''}`}>
                            <div className="space-y-0.5">
                              <div>{role}</div>
                              {isUserRole && (
                                <span className="inline-block text-[8px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">Active</span>
                              )}
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {modulesList.map((mod) => (
                      <tr key={mod} className="border-b border-slate-800/50 hover:bg-slate-950/40">
                        <td className="py-3 px-4 font-semibold text-slate-200">{mod}</td>
                        {rolesList.map((role) => {
                          const isUserRole = user?.role === role;
                          const access = rbacMatrix[role]?.[mod] || 'View';
                          return (
                            <td key={role} className={`py-3 px-4 text-center transition ${isUserRole ? 'bg-emerald-500/5 border-x border-emerald-500/10' : ''}`}>
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                access === 'Manage'
                                  ? 'bg-blue-950 text-blue-300 border border-blue-500/20'
                                  : 'bg-slate-800 text-slate-400 border border-slate-700'
                              }`}>{access}</span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </div>
      </div>
    </AppShell>
  );
}
