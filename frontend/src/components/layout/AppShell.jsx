import { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppShell({ children, title, showSearch, searchPlaceholder, searchQuery, onSearchChange }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex font-sans overflow-x-hidden" style={{ background: 'linear-gradient(180deg, #DAEEFF 0%, #EDF8FF 50%, #F3FAFF 100%)' }}>
      {/* Reusable Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Panel */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Reusable Topbar */}
        <Topbar
          title={title}
          onMenuClick={() => setSidebarOpen(true)}
          showSearch={showSearch}
          searchPlaceholder={searchPlaceholder}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
        />

        {/* Content Wrapper */}
        <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-6">
          {children}
        </div>
      </main>
    </div>
  );
}
