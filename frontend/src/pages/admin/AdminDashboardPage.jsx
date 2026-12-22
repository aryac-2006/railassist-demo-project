import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Waypoints,
  Ban,
  TrainFront,
  AlertTriangle,
  BellRing,
  Users,
  Accessibility,
  ArrowRight,
} from 'lucide-react';
import { api } from '../../services/api';
import { useStation } from '../../context/StationContext';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatTimeAgo } from '../../utils/formatters';

export function AdminDashboardPage() {
  const { activeCode } = useStation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/dashboard?stationCode=${activeCode}`);
      setData(res.data);
    } finally {
      setLoading(false);
    }
  }, [activeCode]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading || !data) return <LoadingSpinner text="Loading station metrics..." />;

  const { stats, recentEmergencies, recentAlerts, activeBlockedPaths } = data;

  const cards = [
    { label: 'Stations', value: stats.totalStations, icon: Building2, color: 'text-navy-800 bg-navy-50', to: '/admin/stations' },
    { label: 'Platforms', value: stats.totalPlatforms, icon: TrainFront, color: 'text-rail-700 bg-rail-50', to: '/admin/platforms' },
    { label: 'Nav Nodes', value: stats.totalNodes, icon: Waypoints, color: 'text-sky-700 bg-sky-50', to: '/admin/nodes' },
    { label: 'Blocked Paths', value: stats.blockedPathsCount, icon: Ban, color: 'text-red-700 bg-red-50', to: '/admin/blocked-paths' },
    { label: 'Active Alerts', value: stats.activeAlerts, icon: BellRing, color: 'text-amber-700 bg-amber-50', to: '/admin/alerts' },
    { label: 'Open Emergencies', value: stats.openEmergencies, icon: AlertTriangle, color: 'text-red-700 bg-red-50', to: '/admin/emergencies' },
    { label: 'Registered Users', value: stats.totalUsers, icon: Users, color: 'text-indigo-700 bg-indigo-50', to: '/admin/users' },
    { label: 'Accessible Paths', value: `${stats.accessibilityEdgePercent}%`, icon: Accessibility, color: 'text-emerald-700 bg-emerald-50', to: '/admin/accessibility' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">Operations Dashboard</h1>
          <p className="text-sm text-slate-600">
            Live overview for station <span className="font-mono font-semibold text-navy-900">{activeCode}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/blocked-paths" className="btn-secondary text-xs">
            <Ban className="h-4 w-4 text-red-600" /> Block Path
          </Link>
          <Link to="/admin/alerts" className="btn-primary text-xs">
            <BellRing className="h-4 w-4" /> Broadcast Alert
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, color, to }) => (
          <Link key={label} to={to} className="card flex items-center justify-between p-5 transition hover:border-rail-300">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
              <p className="mt-1 font-mono text-2xl font-bold text-navy-900">{value}</p>
            </div>
            <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Emergency Reports */}
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">Recent Emergency Reports</h2>
            <Link to="/admin/emergencies" className="inline-flex items-center gap-1 text-xs font-semibold text-rail-600 hover:underline">
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recentEmergencies.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">No emergency reports recorded.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentEmergencies.map((em) => (
                <div key={em._id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold capitalize text-navy-900">
                      {em.category.replace(/_/g, ' ')} — {em.locationLabel}
                    </span>
                    <Badge variant={em.status === 'resolved' ? 'green' : em.priority === 'critical' ? 'red' : 'amber'}>
                      {em.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{em.description}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {em.reporterName} &bull; {formatTimeAgo(em.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Blocked Paths + Recent Alerts */}
        <div className="space-y-6">
          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-navy-900">Active Blocked Corridors</h2>
              <Link to="/admin/blocked-paths" className="text-xs font-semibold text-rail-600 hover:underline">
                Manage &rarr;
              </Link>
            </div>
            {activeBlockedPaths.length === 0 ? (
              <p className="text-xs text-slate-500">All paths are currently open.</p>
            ) : (
              <ul className="space-y-2">
                {activeBlockedPaths.map((bp) => (
                  <li key={bp._id} className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs">
                    <span className="font-bold text-red-900">
                      {bp.fromLabel} &harr; {bp.toLabel}
                    </span>
                    <p className="mt-0.5 text-red-800">{bp.reason}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-navy-900">Latest Station Alerts</h2>
              <Link to="/admin/alerts" className="text-xs font-semibold text-rail-600 hover:underline">
                View all &rarr;
              </Link>
            </div>
            <ul className="divide-y divide-slate-100 text-xs">
              {recentAlerts.slice(0, 3).map((al) => (
                <li key={al._id} className="py-2.5 first:pt-0 last:pb-0">
                  <p className="font-semibold text-navy-900">{al.title}</p>
                  <p className="mt-0.5 text-slate-500">{al.message}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
