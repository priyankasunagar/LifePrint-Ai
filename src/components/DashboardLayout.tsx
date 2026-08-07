import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { DashboardSidebar } from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';

export function DashboardLayout() {
  const { isAuthed } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!isAuthed) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return (
    <div className="min-h-screen flex bg-[#eef4ff]">
      <div className="hidden lg:flex sticky top-0 h-screen">
        <DashboardSidebar />
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-64 h-full animate-slide-down">
            <DashboardSidebar onNavigate={() => setMobileOpen(false)} />
          </div>
          <button className="flex-1 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X className="w-6 h-6 text-white absolute top-4 right-4" />
          </button>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="lg:hidden sticky top-0 z-40 glass border-b border-white/40 px-4 h-14 flex items-center justify-between">
          <button onClick={() => setMobileOpen(true)} className="p-2 rounded-lg hover:bg-white/60">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-[var(--lp-ink-900)]">LifePrint AI</span>
          <span className="w-9" />
        </div>
        <main className="flex-1 p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
