import { useState, useEffect } from 'react';
import { useAuth } from '../stores/authStore';
import settingsService from '../api/settingsService';

export default function Settings() {
  const { user, logout, restoreAuth } = useAuth();
  
  // Profile Form State
  const [name, setName] = useState(user?.name || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  // Matrix State
  const [rbacMatrix, setRbacMatrix] = useState(null);
  const [matrixLoading, setMatrixLoading] = useState(true);
  const [matrixError, setMatrixError] = useState('');

  const navItems = [
    { name: 'Dashboard', active: false, icon: '📊', path: '/dashboard' },
    { name: 'Fleet', active: false, icon: '🚚', path: '/fleet' },
    { name: 'Drivers', active: false, icon: '👤', path: '/drivers' },
    { name: 'Trips', active: false, icon: '✈️', path: '/trips' },
    { name: 'Maintenance', active: false, icon: '🔧', path: '/maintenance' },
    { name: 'Fuel & Expenses', active: false, icon: '💳', path: '/finance' },
    { name: 'Analytics', active: false, icon: '📈', path: '/analytics' },
    { name: 'Settings', active: true, icon: '⚙️', path: '/settings' },
  ];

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
    if (user?.name) {
      setName(user.name);
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');
    setProfileLoading(true);

    if (!name.strip || !name.trim()) {
      setProfileError('Name cannot be blank.');
      setProfileLoading(false);
      return;
    }

    try {
      await settingsService.updateProfile({ name });
      setProfileSuccess('Profile changes saved successfully!');
      // Refresh Auth Context to sync name globally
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
              className="text-xs font-bold text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg bg-red-500/10 cursor-pointer"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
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
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-slate-500 outline-none cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Assigned Role (Read-only)</label>
                  <input
                    type="text"
                    value={user?.role || ''}
                    disabled
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-slate-500 outline-none cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-slate-200 outline-none"
                    required
                  />
                </div>

                {profileSuccess && (
                  <div className="bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-[11px] leading-relaxed">
                    ✓ {profileSuccess}
                  </div>
                )}

                {profileError && (
                  <div className="bg-red-950/40 border border-red-500/20 text-red-400 p-3 rounded-xl text-[11px] leading-relaxed">
                    ⚠️ {profileError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={profileLoading}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-slate-950 py-3 rounded-xl transition font-bold text-xs cursor-pointer shadow-lg shadow-emerald-500/10 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                >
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
                  <button
                    onClick={fetchRbacMatrix}
                    className="bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs px-4 py-2 rounded-xl font-bold border border-red-500/30 cursor-pointer"
                  >
                    Retry
                  </button>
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
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold">
                          <th className="py-3 px-4">Module</th>
                          {rolesList.map((role) => {
                            const isUserRole = user?.role === role;
                            return (
                              <th
                                key={role}
                                className={`py-3 px-4 text-center transition ${
                                  isUserRole ? 'bg-emerald-500/5 text-emerald-400 border-x border-t border-emerald-500/10' : ''
                                }`}
                              >
                                <div className="space-y-0.5">
                                  <div>{role}</div>
                                  {isUserRole && (
                                    <span className="inline-block text-[8px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">
                                      Active
                                    </span>
                                  )}
                                </div>
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody>
                        {modulesList.map((mod) => (
                          <tr key={mod} className="border-b border-slate-850 hover:bg-slate-950/40">
                            <td className="py-3 px-4 font-semibold text-slate-200">{mod}</td>
                            {rolesList.map((role) => {
                              const isUserRole = user?.role === role;
                              const access = rbacMatrix[role]?.[mod] || 'View';
                              return (
                                <td
                                  key={role}
                                  className={`py-3 px-4 text-center transition ${
                                    isUserRole ? 'bg-emerald-500/5 border-x border-emerald-500/10' : ''
                                  }`}
                                >
                                  <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                    access === 'Manage'
                                      ? 'bg-blue-950 text-blue-300 border border-blue-500/20'
                                      : 'bg-slate-850 text-slate-450 border border-slate-800'
                                  }`}>
                                    {access}
                                  </span>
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
        </div>
      </main>
    </div>
  );
}
