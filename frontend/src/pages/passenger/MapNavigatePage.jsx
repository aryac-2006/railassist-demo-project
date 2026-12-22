import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  Navigation,
  Accessibility,
  Search,
  Clock,
  Ruler,
  Route,
  Ban,
  QrCode,
  CornerUpLeft,
  CornerUpRight,
  ArrowUp,
  ArrowUpDown,
  MapPin,
  AlertCircle,
} from 'lucide-react';
import { useStation } from '../../context/StationContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { api } from '../../services/api';
import { StationMap } from '../../components/map/StationMap';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { FacilityIcon } from '../../utils/icons';
import { formatDuration, humanizeType } from '../../utils/formatters';

const QUICK_NEAREST = [
  { type: 'washroom', label: 'Washroom' },
  { type: 'ticket_counter', label: 'Ticket' },
  { type: 'food_court', label: 'Food' },
  { type: 'water_booth', label: 'Water' },
  { type: 'waiting_room', label: 'Waiting' },
  { type: 'medical', label: 'Medical' },
  { type: 'lift', label: 'Lift' },
  { type: 'exit', label: 'Exit' },
];

export function MapNavigatePage() {
  const [searchParams] = useSearchParams();
  const {
    station,
    activeCode,
    nodes,
    edges,
    platforms,
    facilities,
    blockedPaths,
    currentCheckpoint,
    loading,
  } = useStation();
  const { user } = useAuth();
  const { t, localize } = useLanguage();

  const [fromNodeKey, setFromNodeKey] = useState('');
  const [toNodeKey, setToNodeKey] = useState('');
  const [accessibleOnly, setAccessibleOnly] = useState(
    () => searchParams.get('accessible') === 'true' || Boolean(user?.accessibilityNeeded)
  );
  const [floorFilter, setFloorFilter] = useState('all');
  const [facilityQuery, setFacilityQuery] = useState('');
  const [route, setRoute] = useState(null);
  const [routing, setRouting] = useState(false);
  const [routeError, setRouteError] = useState('');

  // Selectable nodes grouped cleanly (exclude plain unnamed hallway nodes unless selected)
  const selectableNodes = useMemo(() => {
    return [...nodes]
      .filter((n) => n.type !== 'walkway')
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [nodes]);

  // Initialize default start/destination from checkpoint or URL query
  useEffect(() => {
    if (nodes.length === 0) return;
    const qFrom = searchParams.get('from');
    const qTo = searchParams.get('to');
    const defaultStart =
      qFrom ||
      (currentCheckpoint?.stationCode === activeCode ? currentCheckpoint.nodeKey : '') ||
      nodes.find((n) => n.type === 'entrance')?.nodeKey ||
      nodes[0]?.nodeKey ||
      '';
    if (!fromNodeKey || !nodes.some((n) => n.nodeKey === fromNodeKey)) {
      setFromNodeKey(defaultStart);
    }
    if (qTo && nodes.some((n) => n.nodeKey === qTo)) {
      setToNodeKey(qTo);
    }
  }, [nodes, searchParams, currentCheckpoint, activeCode, fromNodeKey]);

  const calculateRoute = useCallback(
    async (src = fromNodeKey, dst = toNodeKey, acc = accessibleOnly) => {
      if (!src || !dst) return;
      setRouting(true);
      setRouteError('');
      try {
        const { data } = await api.post('/navigation/route', {
          stationCode: activeCode,
          fromNodeKey: src,
          toNodeKey: dst,
          accessibleOnly: acc,
          saveHistory: true,
        });
        setRoute(data.route);
      } catch (err) {
        setRoute(null);
        setRouteError(err.message);
      } finally {
        setRouting(false);
      }
    },
    [activeCode, fromNodeKey, toNodeKey, accessibleOnly]
  );

  // Auto-calculate when URL passes ?to=... or user toggles accessibility after route is loaded
  useEffect(() => {
    const qTo = searchParams.get('to');
    if (qTo && fromNodeKey && nodes.some((n) => n.nodeKey === qTo)) {
      calculateRoute(fromNodeKey, qTo, accessibleOnly);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromNodeKey, searchParams.get('to'), accessibleOnly, activeCode]);

  const handleNearest = async (facilityType) => {
    if (!fromNodeKey) {
      setRouteError('Please choose your starting location first.');
      return;
    }
    setRouting(true);
    setRouteError('');
    try {
      const { data } = await api.post('/navigation/nearest', {
        stationCode: activeCode,
        fromNodeKey,
        facilityType,
        accessibleOnly,
      });
      setToNodeKey(data.nearest.nodeKey);
      setRoute(data.route);
    } catch (err) {
      setRouteError(err.message);
    } finally {
      setRouting(false);
    }
  };

  const handleSwap = () => {
    const prevFrom = fromNodeKey;
    const prevTo = toNodeKey;
    setFromNodeKey(prevTo);
    setToNodeKey(prevFrom);
    if (prevFrom && prevTo) calculateRoute(prevTo, prevFrom, accessibleOnly);
  };

  const filteredFacilities = useMemo(() => {
    const q = facilityQuery.trim().toLowerCase();
    return facilities
      .filter((f) => {
        if (!q) return true;
        return (
          f.name.toLowerCase().includes(q) ||
          (f.nameHi || '').toLowerCase().includes(q) ||
          (f.nameMr || '').toLowerCase().includes(q) ||
          f.type.toLowerCase().includes(q) ||
          (f.platformCode || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 12);
  }, [facilities, facilityQuery]);

  const renderTurnIcon = (inst) => {
    if (inst.pathType === 'lift' || inst.pathType === 'stairs' || inst.pathType === 'escalator' || inst.pathType === 'ramp') {
      return <ArrowUpDown className="h-4 w-4 text-emerald-700" />;
    }
    if (inst.turn === 'left') return <CornerUpLeft className="h-4 w-4 text-rail-700" />;
    if (inst.turn === 'right') return <CornerUpRight className="h-4 w-4 text-rail-700" />;
    if (inst.turn === 'arrive') return <MapPin className="h-4 w-4 text-red-600" />;
    return <ArrowUp className="h-4 w-4 text-navy-700" />;
  };

  if (loading && nodes.length === 0) return <LoadingSpinner text={t.common.loading} />;

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-navy-900">{t.map.title}</h1>
            <Badge variant="navy">{station?.code}</Badge>
          </div>
          <p className="mt-0.5 text-sm text-slate-600">
            {station ? localize(station, 'name') : ''} &bull; Powered by A* shortest-path graph routing
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            {[
              { id: 'all', label: t.common.allFloors },
              { id: 'ground', label: t.common.groundFloor },
              { id: 'fob', label: t.common.fobFloor },
            ].map((lvl) => (
              <button
                key={lvl.id}
                onClick={() => setFloorFilter(lvl.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  floorFilter === lvl.id
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>
          <Link to="/qr-checkpoints" className="btn-secondary py-2 text-xs">
            <QrCode className="h-4 w-4 text-rail-600" />
            {t.nav.qr}
          </Link>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Control Panel */}
        <div className="space-y-4 lg:col-span-4">
          {/* Route Planner Card */}
          <div className="card p-4 sm:p-5">
            {currentCheckpoint?.stationCode === activeCode && (
              <div className="mb-3 flex items-center justify-between rounded-lg border border-rail-200 bg-rail-50 px-3 py-2 text-xs text-rail-800">
                <span className="flex items-center gap-1.5 font-semibold">
                  <QrCode className="h-3.5 w-3.5" /> {t.map.currentQr}: {currentCheckpoint.qrCode}
                </span>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="label-text">{t.map.source}</label>
                <select
                  value={fromNodeKey}
                  onChange={(e) => setFromNodeKey(e.target.value)}
                  className="input-field"
                >
                  <option value="">Choose starting location...</option>
                  {selectableNodes.map((n) => (
                    <option key={n.nodeKey} value={n.nodeKey}>
                      {localize(n, 'label')} ({n.floor === 'fob' ? 'FOB' : humanizeType(n.type)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-navy-900"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" /> {t.map.swap}
                </button>
              </div>

              <div>
                <label className="label-text">{t.map.destination}</label>
                <select
                  value={toNodeKey}
                  onChange={(e) => setToNodeKey(e.target.value)}
                  className="input-field"
                >
                  <option value="">Choose destination...</option>
                  {selectableNodes.map((n) => (
                    <option key={n.nodeKey} value={n.nodeKey}>
                      {localize(n, 'label')} ({n.floor === 'fob' ? 'FOB' : humanizeType(n.type)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Accessibility Toggle */}
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 transition hover:border-emerald-300">
                <input
                  type="checkbox"
                  checked={accessibleOnly}
                  onChange={(e) => setAccessibleOnly(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-navy-900">
                    <Accessibility className="h-4 w-4 text-emerald-600" />
                    {t.common.accessibleMode}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">{t.common.accessibleHint}</p>
                </div>
              </label>

              <button
                onClick={() => calculateRoute()}
                disabled={routing || !fromNodeKey || !toNodeKey}
                className="btn-primary w-full"
              >
                <Navigation className="h-4 w-4" />
                {routing ? 'Calculating A* Route...' : t.map.findRoute}
              </button>
            </div>

            {routeError && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{routeError}</span>
              </div>
            )}

            {/* Nearest Facility Quick Finder */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                {t.map.nearestTitle}
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {QUICK_NEAREST.map((item) => (
                  <button
                    key={item.type}
                    onClick={() => handleNearest(item.type)}
                    className="flex flex-col items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-1 py-2 text-[11px] font-medium text-navy-800 transition hover:border-rail-400 hover:bg-rail-50 hover:text-rail-700"
                  >
                    <FacilityIcon type={item.type} className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Search Facilities Card */}
          <div className="card p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={facilityQuery}
                onChange={(e) => setFacilityQuery(e.target.value)}
                placeholder={t.map.searchPlaceholder}
                className="input-field pl-9"
              />
            </div>
            <div className="mt-3 max-h-56 divide-y divide-slate-100 overflow-y-auto">
              {filteredFacilities.map((fac) => (
                <button
                  key={fac.facilityKey}
                  onClick={() => {
                    setToNodeKey(fac.nodeKey);
                    if (fromNodeKey) calculateRoute(fromNodeKey, fac.nodeKey, accessibleOnly);
                  }}
                  className="flex w-full items-center justify-between gap-2 py-2.5 text-left transition hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-navy-800">
                      <FacilityIcon type={fac.type} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-navy-900">
                        {localize(fac, 'name')}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {humanizeType(fac.type)} &bull; {fac.floor === 'fob' ? 'FOB' : 'Ground'}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold text-rail-600">Route</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Map + Directions Column */}
        <div className="space-y-4 lg:col-span-8">
          <div className="relative">
            <StationMap
              station={station}
              nodes={nodes}
              edges={edges}
              platforms={platforms}
              route={route}
              floorFilter={floorFilter}
              startNodeKey={fromNodeKey}
              endNodeKey={toNodeKey}
              checkpointNodeKey={
                currentCheckpoint?.stationCode === activeCode ? currentCheckpoint.nodeKey : ''
              }
              onSetStart={(key) => {
                setFromNodeKey(key);
                if (toNodeKey) calculateRoute(key, toNodeKey, accessibleOnly);
              }}
              onSetEnd={(key) => {
                setToNodeKey(key);
                if (fromNodeKey) calculateRoute(fromNodeKey, key, accessibleOnly);
              }}
            />

            {/* Compact Map Legend Strip */}
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[11px] font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Start (A)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Destination (B)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-rail-600" /> A* Route
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-emerald-600" /> Accessible / Lift / Ramp
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-red-600" /> Blocked Path
              </span>
            </div>
          </div>

          {/* Active Blocked Paths Alert Bar */}
          {blockedPaths.length > 0 && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <Ban className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-bold">Active Corridor Closure ({blockedPaths.length})</p>
                <p className="mt-0.5">
                  {blockedPaths.map((b) => `${b.fromLabel} ↔ ${b.toLabel} (${b.reason})`).join(' • ')}
                </p>
                <p className="mt-0.5 text-amber-800">{t.map.blockedNotice}</p>
              </div>
            </div>
          )}

          {/* Calculated Route Summary & Turn-by-Turn Instructions */}
          <div className="card p-5">
            {!route ? (
              <div className="flex flex-col items-center justify-center py-8 text-center text-slate-500">
                <Route className="h-8 w-8 text-slate-300" />
                <p className="mt-2 max-w-md text-sm">{t.map.noRoute}</p>
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-navy-900">{t.map.directions}</h2>
                      <Badge variant={route.accessibleOnly ? 'green' : 'blue'}>
                        {route.accessibleOnly ? 'Step-Free Route' : 'Shortest A* Path'}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {route.nodes[0]?.label} &rarr; {route.nodes[route.nodes.length - 1]?.label}
                      {' '}&bull; A* explored {route.exploredCount} graph nodes
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center justify-end gap-1 font-mono text-lg font-bold text-navy-900">
                        <Ruler className="h-4 w-4 text-rail-600" />
                        {route.distanceMeters} m
                      </div>
                      <div className="text-[11px] text-slate-500">{t.common.distance}</div>
                    </div>
                    <div className="h-8 w-px bg-slate-200" />
                    <div className="text-right">
                      <div className="flex items-center justify-end gap-1 font-mono text-lg font-bold text-navy-900">
                        <Clock className="h-4 w-4 text-emerald-600" />
                        {formatDuration(route.estimatedSeconds)}
                      </div>
                      <div className="text-[11px] text-slate-500">{t.common.walkTime}</div>
                    </div>
                  </div>
                </div>

                <ol className="mt-4 divide-y divide-slate-100">
                  {route.instructions.map((inst) => (
                    <li key={inst.step} className="flex items-start gap-3 py-3">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-navy-800">
                        {renderTurnIcon(inst)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-navy-900">{inst.text}</p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                          <span>Step {inst.step}</span>
                          <span>&bull; {inst.floor === 'fob' ? 'FOB Level' : 'Ground Level'}</span>
                          {inst.distanceMeters > 0 && (
                            <span className="font-mono">
                              &bull; {inst.distanceMeters}m ({formatDuration(inst.estimatedSeconds)})
                            </span>
                          )}
                          {inst.pathType === 'lift' && <Badge variant="green">Lift</Badge>}
                          {inst.pathType === 'ramp' && <Badge variant="green">Ramp</Badge>}
                          {inst.pathType === 'stairs' && <Badge variant="amber">Stairs</Badge>}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
