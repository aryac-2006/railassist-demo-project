import React from 'react';
import { Link } from 'react-router-dom';
import {
  Map,
  TrainFront,
  Timer,
  QrCode,
  BellRing,
  AlertTriangle,
  Accessibility,
  ArrowRight,
  Route,
  Building2,
  ShieldCheck,
  Navigation,
  Waypoints,
} from 'lucide-react';
import { useStation } from '../../context/StationContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { DemoNotice } from '../../components/common/DemoNotice';
import { Badge } from '../../components/common/Badge';
import { formatTimeAgo } from '../../utils/formatters';

export function HomePage() {
  const { station, platforms, facilities, trains, alerts, blockedPaths } = useStation();
  const { t, localize } = useLanguage();

  const services = [
    {
      to: '/navigate',
      icon: Map,
      title: t.nav.navigate,
      desc: 'Calculate shortest walking routes across platforms, lifts, and facilities using A*.',
      color: 'bg-rail-50 text-rail-700',
    },
    {
      to: '/catch-train',
      icon: Timer,
      title: t.nav.catchTrain,
      desc: 'Compare departure countdown against your walking time to reach the platform on time.',
      color: 'bg-amber-50 text-amber-700',
    },
    {
      to: '/trains',
      icon: TrainFront,
      title: t.nav.trains,
      desc: 'View sample train timetable, platform allocations, delays, and coach positions.',
      color: 'bg-navy-50 text-navy-800',
    },
    {
      to: '/qr-checkpoints',
      icon: QrCode,
      title: t.nav.qr,
      desc: 'Pin your indoor starting point accurately using station QR checkpoint placards.',
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      to: '/alerts',
      icon: BellRing,
      title: t.nav.alerts,
      desc: 'Live platform change, delay, and corridor closure alerts powered by Socket.IO.',
      color: 'bg-sky-50 text-sky-700',
    },
    {
      to: '/emergency',
      icon: AlertTriangle,
      title: t.nav.emergency,
      desc: 'Report medical, security, or wheelchair assistance requests to the station desk.',
      color: 'bg-red-50 text-red-700',
    },
  ];

  const steps = [
    {
      num: '01',
      icon: QrCode,
      title: 'Select Station & Pin Location',
      desc: 'Choose your station or select a printed QR checkpoint placard inside the concourse or platform (no unreliable indoor GPS).',
    },
    {
      num: '02',
      icon: Waypoints,
      title: 'A* Shortest-Path Calculation',
      desc: 'Our graph engine computes the optimal path across walkways, FOBs, stairs, lifts, and ramps while avoiding blocked corridors.',
    },
    {
      num: '03',
      icon: Navigation,
      title: 'Follow Turn-by-Turn Guidance',
      desc: 'View distance, walking time, and step-by-step directions — toggle Step-Free Mode anytime for lifts and wheelchair ramps.',
    },
  ];

  return (
    <div className="space-y-12">
      {/* Dark Navy Hero Band */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-rail-100">
                <TrainFront className="h-3.5 w-3.5" />
                {t.home.kicker}
              </div>
              <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                {t.home.title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy-200 sm:text-lg">
                {t.home.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/navigate"
                  className="inline-flex items-center gap-2 rounded-lg bg-rail-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rail-500"
                >
                  <Map className="h-4 w-4" />
                  {t.home.ctaNavigate}
                </Link>
                <Link
                  to="/catch-train"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  <Timer className="h-4 w-4" />
                  {t.home.ctaCatch}
                </Link>
                <Link
                  to="/stations"
                  className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-navy-200 transition hover:text-white"
                >
                  <Building2 className="h-4 w-4" />
                  {t.home.ctaStations}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Active Station Snapshot Card */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-white/15 bg-white p-6 text-navy-900 shadow-elevated">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-rail-600">
                      {t.common.activeStation}
                    </p>
                    <h2 className="mt-0.5 text-xl font-bold text-navy-900">
                      {station ? localize(station, 'name') : 'Pune Junction'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {station?.zone || 'Central Railway'} &bull; {station?.city}, {station?.state}
                    </p>
                  </div>
                  <span className="rounded-md bg-navy-900 px-2.5 py-1 font-mono text-sm font-bold text-white">
                    {station?.code || 'PUNE'}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="font-mono text-xl font-bold text-navy-900">
                      {platforms.length}
                    </div>
                    <div className="text-[11px] font-medium text-slate-600">Platforms</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="font-mono text-xl font-bold text-navy-900">
                      {facilities.length}
                    </div>
                    <div className="text-[11px] font-medium text-slate-600">Facilities</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="font-mono text-xl font-bold text-navy-900">
                      {trains.length}
                    </div>
                    <div className="text-[11px] font-medium text-slate-600">Sample Trains</div>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Accessibility className="h-4 w-4" /> Step-Free Lifts &amp; Ramps
                    </span>
                    <span className="font-mono font-bold">Active</span>
                  </div>
                  {blockedPaths.length > 0 && (
                    <div className="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2 text-amber-900">
                      <span className="flex items-center gap-1.5 font-semibold">
                        <Route className="h-4 w-4" /> Blocked Corridors
                      </span>
                      <span className="font-mono font-bold">{blockedPaths.length} Rerouted</span>
                    </div>
                  )}
                </div>

                <Link
                  to="/navigate"
                  className="btn-navy mt-5 w-full justify-between"
                >
                  <span>{t.common.viewMap}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <DemoNotice />

        {/* Passenger Services Grid */}
        <section>
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-navy-900">
                {t.home.quickTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{t.home.quickSubtitle}</p>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(({ to, icon: Icon, title, desc, color }) => (
              <Link
                key={to}
                to={to}
                className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-rail-300 hover:shadow-elevated"
              >
                <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-navy-900 group-hover:text-rail-700">
                  {title}
                </h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">{desc}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-rail-600">
                  Open service <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Live Alerts Preview + Accessibility Banner */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="card p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-navy-900">Recent Station Alerts</h3>
              <Link to="/alerts" className="text-xs font-semibold text-rail-600 hover:underline">
                View all &rarr;
              </Link>
            </div>
            {alerts.length === 0 ? (
              <p className="py-6 text-sm text-slate-500">No active alerts for this station.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {alerts.slice(0, 3).map((alert) => (
                  <div key={alert._id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-navy-900">
                        {localize(alert, 'title')}
                      </span>
                      <Badge
                        variant={
                          alert.severity === 'critical'
                            ? 'red'
                            : alert.severity === 'warning'
                              ? 'amber'
                              : 'blue'
                        }
                      >
                        {alert.type.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {localize(alert, 'message')}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {alert.createdBy} &bull; {formatTimeAgo(alert.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 lg:col-span-5">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Accessibility className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-navy-900">
                Built for Inclusive, Step-Free Travel
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                Senior citizens, wheelchair users, and passengers with heavy luggage can toggle{' '}
                <strong>Step-Free Accessible Mode</strong> to automatically avoid stairs and escalators
                and receive lift and ramp directions across every platform.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/navigate?accessible=true" className="btn-primary bg-emerald-700 hover:bg-emerald-800">
                Try Step-Free Routing
              </Link>
              <Link to="/emergency" className="btn-secondary">
                <ShieldCheck className="h-4 w-4 text-navy-700" /> Assistance Desk
              </Link>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-navy-900 sm:text-2xl">{t.home.howTitle}</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {steps.map(({ num, icon: Icon, title, desc }) => (
              <div key={num} className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-rail-700">STEP {num}</span>
                  <Icon className="h-5 w-5 text-navy-700" />
                </div>
                <h3 className="mt-3 text-base font-bold text-navy-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
