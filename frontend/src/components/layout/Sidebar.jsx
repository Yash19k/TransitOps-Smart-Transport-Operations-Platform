import { useAuth } from '../../stores/authStore';

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  
  const currentPath = window.location.pathname;

  const navItems = [
    { name: 'Dashboard', icon: '📊', path: '/dashboard' },
    { name: 'Fleet', icon: '🚚', path: '/fleet' },
    { name: 'Drivers', icon: '👤', path: '/drivers' },
    { name: 'Trips', icon: '✈️', path: '/trips' },
    { name: 'Maintenance', icon: '🔧', path: '/maintenance' },
    { name: 'Fuel & Expenses', icon: '💳', path: '/finance' },
    { name: 'Analytics', icon: '📈', path: '/analytics' },
    { name: 'Settings', icon: '⚙️', path: '/settings' },
  ];

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm md:hidden transition-opacity duration-300"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 overflow-y-auto flex-1">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <span className="text-2xl font-bold tracking-tight text-emerald-400">TransitOps</span>
            {/* Mobile Close Button */}
            <button
              onClick={onClose}
              className="md:hidden text-slate-400 hover:text-slate-200 text-lg p-1"
            >
              ✕
            </button>
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = currentPath === item.path;
              return (
                <a
                  href={item.path}
                  key={item.name}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                    active
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.name}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Footer info & Logout */}
        <div className="p-6 border-t border-slate-800 space-y-4 bg-slate-900">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center font-bold text-emerald-400 border border-slate-700">
              {user?.name?.[0] || 'U'}
            </div>
            <div className="truncate">
              <p className="text-sm font-bold truncate text-slate-100">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
