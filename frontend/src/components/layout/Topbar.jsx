import { useAuth } from '../../stores/authStore';

export default function Topbar({ title, onMenuClick, showSearch = false, searchPlaceholder = "Search...", searchQuery = "", onSearchChange }) {
  const { logout } = useAuth();

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-6 md:px-8">
      {/* Mobile Toggle & Title */}
      <div className="flex items-center space-x-4">
        <button
          onClick={onMenuClick}
          className="md:hidden text-slate-400 hover:text-slate-200 text-xl focus:outline-none p-1"
        >
          ☰
        </button>
        <h1 className="text-lg font-bold text-slate-100 hidden sm:block">{title}</h1>
      </div>

      {/* Optional Search Bar */}
      {showSearch ? (
        <div className="flex items-center space-x-2 bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 w-64 md:w-80">
          <span className="text-slate-500 text-sm">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="bg-transparent border-none text-xs focus:outline-none w-full text-slate-200 placeholder-slate-500"
          />
        </div>
      ) : (
        <div className="flex-1 max-w-xs md:max-w-md" />
      )}

      {/* Mobile Sign Out Shortcut */}
      <div className="flex items-center space-x-4 md:hidden">
        <button
          onClick={logout}
          className="text-[10px] font-bold text-red-400 border border-red-500/20 px-2.5 py-1.5 rounded-lg bg-red-500/10"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
