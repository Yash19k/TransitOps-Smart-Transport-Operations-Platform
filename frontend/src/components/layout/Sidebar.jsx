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
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden transition-opacity duration-300"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 overflow-y-auto flex-1">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg flex items-center justify-center text-white text-sm font-bold" style={{ background: 'linear-gradient(135deg, #3CA7FF, #168BFF)' }}>T</div>
              <span className="text-xl font-bold tracking-tight text-slate-800">TransitOps</span>
            </div>
            {/* Mobile Close Button */}
            <button
              onClick={onClose}
              className="md:hidden text-slate-400 hover:text-slate-600 text-lg p-1"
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
                  className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                    active
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  <span>{item.name}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Footer info & Logout */}
        <div className="p-5 border-t border-slate-100 space-y-3 bg-white">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-full flex items-center justify-center font-bold text-white text-sm" style={{ background: 'linear-gradient(135deg, #3CA7FF, #168BFF)' }}>
              {user?.name?.[0] || 'U'}
            </div>
            <div className="truncate">
              <p className="text-sm font-semibold truncate text-slate-800">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 py-2 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
