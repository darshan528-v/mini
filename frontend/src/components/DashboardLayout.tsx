import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ScanSearch,
  History,
  UserCircle,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { Logo } from "./Logo";
import { useAuth } from "../context/AuthContext";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/detect", label: "Detect Media", icon: ScanSearch },
    { to: "/history", label: "My History", icon: History },
    { to: "/profile", label: "Profile", icon: UserCircle },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="mb-8 flex items-center justify-between">
          <NavLink to="/" onClick={() => setSidebarOpen(false)}>
            <Logo size="md" />
          </NavLink>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-[#087BFF]/30 to-[#00D9FF]/15 text-white border border-[#00D9FF]/40 shadow-[0_0_20px_rgba(0,217,255,0.18)]"
                      : "text-slate-300 hover:bg-white/5 hover:text-white border border-transparent"
                  }`
                }
              >
                <Icon className="h-5 w-5 text-[#00D9FF]" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-[#00D9FF]/20 bg-[#0B1740]/60 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#00D9FF]">
            <ShieldCheck className="h-4 w-4" />
            Zero-Storage Privacy
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Uploaded media & frames are auto-deleted immediately after AI analysis.
          </p>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user?.full_name}</p>
            <p className="truncate text-xs text-slate-400">{user?.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/20 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-[#050B25] bg-grid-pattern text-white">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed -top-40 left-1/4 h-96 w-96 rounded-full bg-[#087BFF]/15 blur-[130px]" />
      <div className="pointer-events-none fixed bottom-0 right-1/4 h-96 w-96 rounded-full bg-[#8B2CFF]/15 blur-[130px]" />

      <div className="relative flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-72 shrink-0 border-r border-white/10 bg-[#050B25]/90 backdrop-blur-xl lg:block">
          <div className="sticky top-0 h-screen">{SidebarContent}</div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 w-72 border-r border-white/10 bg-[#050B25]">
              {SidebarContent}
            </aside>
          </div>
        )}

        {/* Main Content */}
        <div className="flex flex-1 flex-col min-w-0">
          {/* Mobile Top Bar */}
          <header className="flex items-center justify-between border-b border-white/10 bg-[#050B25]/80 px-4 py-3 backdrop-blur-xl lg:hidden">
            <Logo size="sm" />
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-white/10 p-2 text-slate-300"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
};
