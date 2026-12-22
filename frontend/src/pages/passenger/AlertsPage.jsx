import React, { useEffect, useState } from 'react';
import { BellRing, AlertTriangle, Info, Ban, TrainFront, Radio } from 'lucide-react';
import { useStation } from '../../context/StationContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSocket } from '../../context/SocketContext';
import { api } from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { DemoNotice } from '../../components/common/DemoNotice';
import { formatTimeAgo } from '../../utils/formatters';

export function AlertsPage() {
  const { activeCode, station, alerts, blockedPaths } = useStation();
  const { t, localize } = useLanguage();
  const { connected } = useSocket();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    api
      .get(`/alerts/notifications?stationCode=${activeCode}`)
      .then((res) => setNotifications(res.data.notifications || []))
      .catch(() => {});
  }, [activeCode, alerts.length]);

  const iconFor = (type) => {
    if (type === 'platform_change') return <TrainFront className="h-5 w-5 text-amber-600" />;
    if (type === 'path_blocked') return <Ban className="h-5 w-5 text-red-600" />;
    if (type === 'delay') return <AlertTriangle className="h-5 w-5 text-amber-600" />;
    return <Info className="h-5 w-5 text-rail-600" />;
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            {t.alerts.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {station ? localize(station, 'name') : ''} &bull; {t.alerts.subtitle}
          </p>
        </div>
        <Badge variant={connected ? 'green' : 'amber'} className="self-start px-3 py-1">
          <Radio className="h-3.5 w-3.5" />
          {connected ? 'Socket.IO Live Connected' : 'Reconnecting...'}
        </Badge>
      </div>

      <DemoNotice message="Alerts published by administrators inside the RailAssist Admin Portal appear here instantly in real time via Socket.IO." />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <h2 className="text-lg font-bold text-navy-900">Active Advisories ({alerts.length})</h2>
          {alerts.length === 0 ? (
            <div className="card p-8 text-center text-sm text-slate-500">
              No active advisories at this station.
            </div>
          ) : (
            alerts.map((alert) => (
              <div
                key={alert._id}
                className={`card flex items-start gap-4 p-5 ${
                  alert.severity === 'critical'
                    ? 'border-red-200'
                    : alert.severity === 'warning'
                      ? 'border-amber-200'
                      : 'border-slate-200'
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                  {iconFor(alert.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-navy-900">
                      {localize(alert, 'title')}
                    </h3>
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
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                    {localize(alert, 'message')}
                  </p>
                  {alert.oldPlatform && alert.newPlatform && (
                    <p className="mt-2 inline-block rounded bg-amber-50 px-2.5 py-1 font-mono text-xs font-semibold text-amber-900">
                      {alert.oldPlatform} &rarr; {alert.newPlatform} (Train {alert.relatedTrainNumber})
                    </p>
                  )}
                  <p className="mt-2 text-[11px] text-slate-400">
                    Issued by {alert.createdBy} &bull; {formatTimeAgo(alert.createdAt)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="space-y-4 lg:col-span-4">
          <div className="card p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900">
              <Ban className="h-4 w-4 text-red-600" /> Blocked Corridors ({blockedPaths.length})
            </h3>
            {blockedPaths.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">All station pathways are currently open.</p>
            ) : (
              <ul className="mt-3 space-y-2.5 text-xs">
                {blockedPaths.map((bp) => (
                  <li key={bp._id} className="rounded-lg border border-red-200 bg-red-50 p-3">
                    <p className="font-bold text-red-900">
                      {bp.fromLabel} &harr; {bp.toLabel}
                    </p>
                    <p className="mt-1 text-red-800">{bp.reason}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-navy-900">
              <BellRing className="h-4 w-4 text-rail-600" /> Recent Activity Log
            </h3>
            <ul className="mt-3 divide-y divide-slate-100 text-xs">
              {notifications.slice(0, 8).map((n) => (
                <li key={n._id} className="py-2.5 first:pt-0 last:pb-0">
                  <p className="font-semibold text-navy-900">{n.title}</p>
                  <p className="mt-0.5 text-slate-500">{n.message}</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">{formatTimeAgo(n.createdAt)}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
