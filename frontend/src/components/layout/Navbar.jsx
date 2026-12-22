import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  TrainFront,
  Menu,
  X,
  Globe,
  ShieldCheck,
  User,
  LogOut,
  MapPin,
  Bell,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStation } from '../../context/StationContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSocket } from '../../context/SocketContext';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { station, alerts, dbMode } = useStation();
  const { lang, setLang, t } = useLanguage();
  const { connected } = useSocket();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/navigate', label: t.nav.navigate },
    { to: '/trains', label: t.nav.trains },
    { to: '/catch-train', label: t.nav.catchTrain },
    { to: '/qr-checkpoints', label: t.nav.qr },
    { to: '/alerts', label: t.nav.alerts, badge: alerts.length },
    { to: '/emergency', label: t.nav.emergency, danger: true },
  ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-navy-800/70 bg-navy-900 text-white shadow-sm">
      {/* Subtle Top Utility Strip */}
      <div className="border-b border-white/10 bg-navy-950/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 text-[11px] text-navy-200 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/stations"
              className="inline-flex items-center gap-1.5 font-medium text-white transition hover:text-rail-200"
            >
              <MapPin className="h-3.5 w-3.5 text-rail-200" />
              <span className="truncate">
                {station ? `${station.name} (${station.code})` : t.common.selectStation}
              </span>
            </Link>
            <span className="hidden text-white/25 sm:inline">|</span>
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <span
                className={`h-1.5 w-1.5 rounded-full ${connected ? 'bg-emerald-400' : 'bg-sky-400'}`}
              />
              {connected ? 'Live Alerts Connected' : 'Alerts Auto-Sync'}
            </span>
            <span className="hidden rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-navy-100 md:inline">
              {dbMode === 'mongodb' ? 'Atlas DB' : 'Demo Store'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Globe className="h-3.5 w-3.5 text-navy-300" />
              {['en', 'hi', 'mr'].map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`rounded px-1.5 py-0.5 text-[11px] font-semibold transition ${
                    lang === code
                      ? 'bg-rail-600 text-white'
                      : 'text-navy-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {code === 'en' ? 'EN' : code === 'hi' ? 'हि' : 'म'}
                </button>
              ))}
            </div>
            <Link
              to={isAdmin ? '/admin' : '/admin/login'}
              className="hidden items-center gap-1 text-navy-200 transition hover:text-white sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.nav.admin}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rail-600 text-white">
            <TrainFront className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-base font-bold tracking-tight text-white">{t.brand}</div>
            <div className="text-[10px] font-medium uppercase tracking-wider text-navy-300">
              {t.brandTag}
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-white/15 text-white'
                    : item.danger
                      ? 'text-red-200 hover:bg-red-500/20 hover:text-white'
                      : 'text-navy-100 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-navy-950">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Auth Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/10"
              >
                <User className="h-4 w-4 text-rail-200" />
                <span className="max-w-[120px] truncate">{user?.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center justify-center rounded-lg border border-white/15 p-2 text-navy-200 transition hover:bg-white/10 hover:text-white"
                title={t.nav.logout}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-navy-100 transition hover:bg-white/10 hover:text-white"
              >
                {t.nav.login}
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-rail-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-rail-500"
              >
                {t.nav.register}
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link to="/alerts" className="relative rounded-lg p-2 text-navy-100 hover:bg-white/10">
            <Bell className="h-5 w-5" />
            {alerts.length > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-400" />
            )}
          </Link>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg p-2 text-white hover:bg-white/10"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-navy-900 px-4 pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-rail-600 text-white'
                      : item.danger
                        ? 'text-red-200 hover:bg-red-500/20'
                        : 'text-navy-100 hover:bg-white/10'
                  }`
                }
              >
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-navy-950">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
            <Link
              to="/stations"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-navy-100 hover:bg-white/10"
            >
              {t.nav.stations}
            </Link>
            <Link
              to={isAdmin ? '/admin' : '/admin/login'}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-navy-100 hover:bg-white/10"
            >
              <ShieldCheck className="h-4 w-4" />
              {t.nav.admin}
            </Link>
          </nav>

          <div className="mt-4 border-t border-white/10 pt-3">
            {isAuthenticated ? (
              <div className="flex items-center justify-between gap-2">
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 text-sm font-semibold text-white"
                >
                  <User className="h-4 w-4 text-rail-200" />
                  {user?.name}
                </Link>
                <button
                  onClick={handleLogout}
                  className="rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  {t.nav.logout}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-white/20 py-2 text-center text-sm font-semibold text-white"
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-rail-600 py-2 text-center text-sm font-semibold text-white"
                >
                  {t.nav.register}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
