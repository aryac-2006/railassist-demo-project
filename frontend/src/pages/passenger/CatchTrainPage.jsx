import React, { useState, useEffect, useMemo } from 'react';
import { Timer, Accessibility, AlertTriangle, CheckCircle2, Clock, Ruler } from 'lucide-react';
import { useStation } from '../../context/StationContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { api } from '../../services/api';
import { StationMap } from '../../components/map/StationMap';
import { DemoNotice } from '../../components/common/DemoNotice';
import { Badge } from '../../components/common/Badge';
import { formatDuration } from '../../utils/formatters';

export function CatchTrainPage() {
  const { station, activeCode, trains, nodes, edges, platforms, currentCheckpoint } = useStation();
  const { t, localize } = useLanguage();

  const [fromNodeKey, setFromNodeKey] = useState('');
  const [trainNumber, setTrainNumber] = useState('');
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectableNodes = useMemo(
    () => [...nodes].filter((n) => n.type !== 'walkway').sort((a, b) => a.label.localeCompare(b.label)),
    [nodes]
  );

  useEffect(() => {
    if (nodes.length > 0 && !fromNodeKey) {
      const def =
        (currentCheckpoint?.stationCode === activeCode ? currentCheckpoint.nodeKey : '') ||
        nodes.find((n) => n.type === 'entrance')?.nodeKey ||
        nodes[0].nodeKey;
      setFromNodeKey(def);
    }
    if (trains.length > 0 && !trainNumber) {
      setTrainNumber(trains[0].trainNumber);
    }
  }, [nodes, trains, activeCode, currentCheckpoint, fromNodeKey, trainNumber]);

  const handleCheck = async () => {
    if (!fromNodeKey || !trainNumber) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/navigation/catch-train', {
        stationCode: activeCode,
        fromNodeKey,
        trainNumber,
        accessibleOnly,
      });
      setResult(data);
    } catch (err) {
      setError(err.message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const urgencyStyles = {
    comfortable: {
      border: 'border-emerald-200 bg-emerald-50',
      text: 'text-emerald-900',
      icon: CheckCircle2,
      label: 'Comfortable Buffer',
    },
    hurry: {
      border: 'border-amber-200 bg-amber-50',
      text: 'text-amber-900',
      icon: Clock,
      label: 'Hurry — Tight Window',
    },
    critical: {
      border: 'border-red-200 bg-red-50',
      text: 'text-red-900',
      icon: AlertTriangle,
      label: 'Urgent — Departure Imminent',
    },
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            {t.catchTrain.title}
          </h1>
          <Badge variant="amber">Sample Departure Countdowns</Badge>
        </div>
        <p className="mt-1 text-sm text-slate-600">{t.catchTrain.subtitle}</p>
      </div>

      <DemoNotice message="Sample timing countdowns are used for demonstration because no live railway running-status API is connected. The walking distance and time are genuinely computed using the A* graph algorithm." />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="card space-y-4 p-5">
            <div>
              <label className="label-text">{t.catchTrain.selectTrain}</label>
              <select
                value={trainNumber}
                onChange={(e) => setTrainNumber(e.target.value)}
                className="input-field"
              >
                {trains.map((tr) => (
                  <option key={tr.trainNumber} value={tr.trainNumber}>
                    {tr.trainNumber} — {tr.name} ({tr.platformCode}, {tr.minutesToDeparture}m left)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">{t.catchTrain.startLocation}</label>
              <select
                value={fromNodeKey}
                onChange={(e) => setFromNodeKey(e.target.value)}
                className="input-field"
              >
                {selectableNodes.map((n) => (
                  <option key={n.nodeKey} value={n.nodeKey}>
                    {localize(n, 'label')}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-navy-900">
              <input
                type="checkbox"
                checked={accessibleOnly}
                onChange={(e) => setAccessibleOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600"
              />
              <Accessibility className="h-4 w-4 text-emerald-600" />
              {t.common.accessibleMode}
            </label>

            <button
              onClick={handleCheck}
              disabled={loading || !fromNodeKey || !trainNumber}
              className="btn-primary w-full"
            >
              <Timer className="h-4 w-4" />
              {loading ? 'Calculating...' : t.catchTrain.checkBtn}
            </button>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                {error}
              </div>
            )}
          </div>

          {result && (() => {
            const u = urgencyStyles[result.timing.urgency] || urgencyStyles.comfortable;
            const UIcon = u.icon;
            return (
              <div className={`rounded-xl border p-5 ${u.border} ${u.text}`}>
                <div className="flex items-center gap-2 text-sm font-bold">
                  <UIcon className="h-5 w-5" />
                  {u.label}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed opacity-90">
                  {result.timing.recommendation}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-white/80 p-3 text-center text-navy-900">
                  <div>
                    <div className="font-mono text-lg font-bold">
                      {result.timing.minutesToDeparture}m
                    </div>
                    <div className="text-[10px] font-semibold uppercase text-slate-500">
                      Departs In
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-lg font-bold">
                      {result.timing.briskWalkMinutes}m
                    </div>
                    <div className="text-[10px] font-semibold uppercase text-slate-500">
                      Brisk Walk
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-lg font-bold">
                      {result.route.distanceMeters}m
                    </div>
                    <div className="text-[10px] font-semibold uppercase text-slate-500">
                      Distance
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs font-semibold">
                  <span>Assigned Platform: {result.train.platformCode}</span>
                  <span>Normal walk: {formatDuration(result.route.estimatedSeconds)}</span>
                </div>
              </div>
            );
          })()}
        </div>

        <div className="space-y-4 lg:col-span-8">
          <StationMap
            station={station}
            nodes={nodes}
            edges={edges}
            platforms={platforms}
            route={result?.route || null}
            startNodeKey={fromNodeKey}
            endNodeKey={result?.platform?.nodeKey || ''}
            heightClass="h-[460px] lg:h-[520px]"
          />

          {result?.route && (
            <div className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-navy-900">Fastest Directions to {result.train.platformCode}</h3>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-slate-600">
                  <Ruler className="h-3.5 w-3.5" /> {result.route.distanceMeters} m
                </span>
              </div>
              <ol className="space-y-2 text-xs text-slate-700">
                {result.route.instructions.map((step) => (
                  <li key={step.step} className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-900 font-mono text-[10px] font-bold text-white">
                      {step.step}
                    </span>
                    <span className="pt-0.5">{step.text}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
