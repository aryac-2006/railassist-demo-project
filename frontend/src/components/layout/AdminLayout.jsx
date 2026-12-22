import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  TrainTrack,
  Waypoints,
  Ban,
  TrainFront,
  BellRing,
  AlertTriangle,
  MapPin,
  Accessibility,
  Users,
  BarChart3,
  LogOut,
  ArrowLeft,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStation } from '../../context/StationContext';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/stations', label: 'Stations', icon: Building2 },
  { to: '/admin/platforms', label: 'Platforms', icon: TrainTrack },
  { to: '/admin/nodes', label: 'Map & Graph Nodes', icon: Waypoints },
  { to: '/admin/blocked-paths', label: 'Blocked Paths', icon: Ban },
  { to: '/admin/trains', label: 'Trains', icon: TrainFront },
  { to: '/admin/alerts', label: 'Alerts', icon: BellRing },
  { to: '/admin/emergencies', label: 'Emergency Reports', icon: AlertTriangle },
  { to: '/admin/facilities', label: 'Facilities', icon: MapPin },
  { to: '/admin/accessibility', label: 'Accessibility', icon: Accessibility },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/analytics', label: 'Reports & Analytics', icon: BarChart3 },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { stations, activeCode, selectStation, dbMode } = useStation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen bg-[#F4F6F9]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-navy-950 text-navy-100 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link to="/admin" className="flex items-center gap-2.5 text-white">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rail-600">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold tracking-tight">RailAssist Admin</div>
              <div className="text-[10px] uppercase tracking-wider text-navy-300">
                Operations Portal
              </div>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded p-1 text-navy-300 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {ADMIN_LINKS.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-rail-600 text-white'
                        : 'text-navy-200 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-3">
          <Link
            to="/"
            className="mb-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-navy-200 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Passenger Portal
          </Link>
          <div className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
              <p className="truncate text-[10px] text-navy-300">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded p-1.5 text-navy-300 hover:bg-white/10 hover:text-white"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-navy-800 hover:bg-slate-100 lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden text-sm font-semibold text-navy-900 sm:inline">
              Station Control Console
            </span>
            <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-slate-600">
              {dbMode === 'mongodb' ? 'MongoDB Atlas' : 'Demo Store'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="admin-station-select" className="hidden text-xs font-semibold text-slate-500 sm:inline">
              Station:
            </label>
            <select
              id="admin-station-select"
              value={activeCode}
              onChange={(e) => selectStation(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 focus:border-rail-600 focus:outline-none"
            >
              {stations.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
