import { useAuth } from '../../stores/authStore';

export default function Topbar({ title, onMenuClick, showSearch = false, searchPlaceholder = "Search...", searchQuery = "", onSearchChange }) {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 border-b border-slate-200/80 bg-white/80 backdrop-blur-md flex items-center justify-between px-5 md:px-8">
      {/* Mobile Toggle & Title */}
      <div className="flex items-center space-x-4">
        <button
          onClick={onMenuClick}
          className="md:hidden text-slate-500 hover:text-slate-700 text-xl focus:outline-none p-1"
        >
          ☰
        </button>
        <h1 className="text-base font-bold text-slate-800 hidden sm:block">{title}</h1>
      </div>

      {/* Optional Search Bar */}
      {showSearch ? (
        <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 w-56 md:w-72 transition-all focus-within:border-blue-300 focus-within:shadow-sm focus-within:shadow-blue-100">
          <span className="text-slate-400 text-sm">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="bg-transparent border-none text-sm focus:outline-none w-full text-slate-700 placeholder-slate-400"
          />
        </div>
      ) : (
        <div className="flex-1 max-w-xs md:max-w-md" />
      )}

      {/* User info (desktop) & Mobile Sign Out */}
      <div className="flex items-center space-x-3">
        {user && (
          <div className="hidden md:flex items-center space-x-2">
            <span className="text-sm text-slate-600 font-medium">{user.name}</span>
            <span className="text-xs bg-blue-50 text-blue-600 font-semibold px-2.5 py-1 rounded-full border border-blue-100">{user.role}</span>
          </div>
        )}
        <div className="md:hidden">
          <button
            onClick={logout}
            className="text-xs font-semibold text-rose-500 border border-rose-200 px-2.5 py-1.5 rounded-lg bg-rose-50 cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
