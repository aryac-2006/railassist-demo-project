import React, { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { api } from '../../services/api';
import { useStation } from '../../context/StationContext';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export function AdminAnalyticsPage() {
  const { activeCode } = useStation();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get(`/admin/dashboard?stationCode=${activeCode}`).then((res) => setData(res.data));
  }, [activeCode]);

  if (!data) return <LoadingSpinner text="Loading analytics..." />;

  const { stats, analytics } = data;
  const emergencyEntries = Object.entries(analytics.emergencyByCategory || {});
  const facilityEntries = Object.entries(analytics.facilitiesByType || {}).sort((a, b) => b[1] - a[1]);
  const maxFac = Math.max(1, ...facilityEntries.map((x) => x[1]));
  const maxDest = Math.max(1, ...(analytics.popularDestinations || []).map((x) => x.count));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-navy-900">
          <BarChart3 className="h-6 w-6 text-rail-600" /> Reports &amp; Analytics
        </h1>
        <p className="text-sm text-slate-600">
          Station graph coverage, accessibility ratio, and navigation usage for <span className="font-mono font-semibold">{activeCode}</span>.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">Total A* Routes Run</div>
          <div className="mt-1 font-mono text-2xl font-bold text-navy-900">{stats.totalNavigations}</div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">Step-Free Routes</div>
          <div className="mt-1 font-mono text-2xl font-bold text-emerald-700">{stats.accessibleRoutesCount}</div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">Accessible Edges</div>
          <div className="mt-1 font-mono text-2xl font-bold text-rail-700">{stats.accessibilityEdgePercent}%</div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">Accessible Facilities</div>
          <div className="mt-1 font-mono text-2xl font-bold text-navy-900">{stats.accessibilityFacilityPercent}%</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-4 text-base font-bold text-navy-900">Facilities by Category</h2>
          <div className="space-y-3">
            {facilityEntries.map(([type, count]) => (
              <div key={type}>
                <div className="mb-1 flex justify-between text-xs font-medium">
                  <span className="capitalize text-slate-700">{type.replace(/_/g, ' ')}</span>
                  <span className="font-mono font-bold text-navy-900">{count}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-rail-600" style={{ width: `${(count / maxFac) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="mb-4 text-base font-bold text-navy-900">Popular Navigated Destinations</h2>
            {(analytics.popularDestinations || []).length === 0 ? (
              <p className="text-xs text-slate-500">No passenger route logs recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {analytics.popularDestinations.map((item) => (
                  <div key={item.label}>
                    <div className="mb-1 flex justify-between text-xs font-medium">
                      <span className="text-slate-700">{item.label}</span>
                      <span className="font-mono font-bold text-navy-900">{item.count}</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-emerald-600" style={{ width: `${(item.count / maxDest) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-5">
            <h2 className="mb-3 text-base font-bold text-navy-900">Emergency Reports by Category</h2>
            {emergencyEntries.length === 0 ? (
              <p className="text-xs text-slate-500">No emergency reports recorded.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {emergencyEntries.map(([cat, count]) => (
                  <div key={cat} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="text-xs font-medium capitalize text-slate-600">{cat.replace(/_/g, ' ')}</div>
                    <div className="mt-0.5 font-mono text-xl font-bold text-navy-900">{count}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
