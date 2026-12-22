import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, TrainFront, Navigation, Clock, ArrowRight } from 'lucide-react';
import { useStation } from '../../context/StationContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { DemoNotice } from '../../components/common/DemoNotice';
import { Badge } from '../../components/common/Badge';

const STATUS_META = {
  on_time: { label: 'On Time', variant: 'green' },
  boarding: { label: 'Boarding', variant: 'blue' },
  delayed: { label: 'Delayed', variant: 'amber' },
  platform_changed: { label: 'Platform Changed', variant: 'red' },
  departed: { label: 'Departed', variant: 'slate' },
  cancelled: { label: 'Cancelled', variant: 'red' },
};

export function TrainsPage() {
  const { station, trains, platforms } = useStation();
  const { t, localize } = useLanguage();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const platformNodeMap = useMemo(() => {
    const map = new Map();
    platforms.forEach((p) => map.set(p.code, p.nodeKey));
    return map;
  }, [platforms]);

  const filteredTrains = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trains.filter((tr) => {
      if (statusFilter && tr.status !== statusFilter) return false;
      if (!q) return true;
      return (
        tr.trainNumber.toLowerCase().includes(q) ||
        tr.name.toLowerCase().includes(q) ||
        tr.origin.toLowerCase().includes(q) ||
        tr.destination.toLowerCase().includes(q) ||
        tr.platformCode.toLowerCase().includes(q)
      );
    });
  }, [trains, query, statusFilter]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              {t.trains.title}
            </h1>
            <Badge variant="amber">{t.trains.sampleBadge}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {station ? localize(station, 'name') : ''} &bull; {t.trains.subtitle}
          </p>
        </div>
        <Link to="/catch-train" className="btn-navy">
          <Clock className="h-4 w-4" />
          {t.nav.catchTrain}
        </Link>
      </div>

      <DemoNotice message="Sample Railway Timetable: No authorized live NTES/IRCTC API is connected. Displayed train times, delays, and platform assignments are demonstration records managed from the Admin Portal." />

      {/* Search & Filter */}
      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search train number, name, destination, or platform..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field sm:w-52"
        >
          <option value="">All Statuses</option>
          <option value="on_time">On Time</option>
          <option value="boarding">Boarding</option>
          <option value="delayed">Delayed</option>
          <option value="platform_changed">Platform Changed</option>
        </select>
      </div>

      {/* Responsive Table / Cards */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Train</th>
                <th className="px-4 py-3.5">Route</th>
                <th className="px-4 py-3.5">Departure</th>
                <th className="px-4 py-3.5">Platform</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Coach Position</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredTrains.map((tr) => {
                const st = STATUS_META[tr.status] || { label: tr.status, variant: 'slate' };
                const pfNode = platformNodeMap.get(tr.platformCode) || '';
                return (
                  <tr key={tr._id || tr.trainNumber} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
                          <TrainFront className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-mono text-xs font-bold text-rail-700">
                            {tr.trainNumber}
                          </div>
                          <div className="font-semibold text-navy-900">{tr.name}</div>
                          <div className="text-[11px] text-slate-500">{tr.trainType}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-700">
                      <span className="font-semibold">{tr.origin}</span>
                      <ArrowRight className="mx-1 inline h-3 w-3 text-slate-400" />
                      <span className="font-semibold">{tr.destination}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-mono text-sm font-bold text-navy-900">
                        {tr.expectedDeparture}
                      </div>
                      {tr.delayMinutes > 0 && (
                        <div className="text-[11px] font-medium text-amber-700">
                          Sch: {tr.scheduledDeparture} (+{tr.delayMinutes}m)
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-md bg-navy-900 px-2.5 py-1 font-mono text-xs font-bold text-white">
                        {tr.platformCode}
                      </span>
                      {tr.previousPlatform && (
                        <div className="mt-1 text-[10px] font-semibold text-red-600">
                          Prev: {tr.previousPlatform}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={st.variant}>{st.label}</Badge>
                    </td>
                    <td className="max-w-[180px] px-4 py-4 font-mono text-[10px] leading-relaxed text-slate-600">
                      {tr.coachPosition}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/navigate?to=${encodeURIComponent(pfNode)}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-rail-50 px-3 py-1.5 text-xs font-semibold text-rail-700 transition hover:bg-rail-100"
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        {t.trains.routeToPlatform}
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {filteredTrains.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">
                    No trains match your search filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Platform Details Summary */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-navy-900">Platform Accessibility &amp; Amenities</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {platforms.map((pf) => (
            <div key={pf.code} className="card p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-navy-900 px-2 py-0.5 font-mono text-xs font-bold text-white">
                    {pf.code}
                  </span>
                  <span className="text-sm font-bold text-navy-900">{pf.name}</span>
                </div>
                <Badge
                  variant={
                    pf.status === 'open'
                      ? 'green'
                      : pf.status === 'crowded'
                        ? 'amber'
                        : 'red'
                  }
                >
                  {pf.status}
                </Badge>
              </div>
              <p className="mt-2 text-xs text-slate-600">{pf.direction}</p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                {pf.hasLift && <Badge variant="green">Lift</Badge>}
                {pf.hasEscalator && <Badge variant="blue">Escalator</Badge>}
                {pf.hasRamp && <Badge variant="green">Ramp</Badge>}
                {pf.hasTactilePath && <Badge variant="slate">Tactile Path</Badge>}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
