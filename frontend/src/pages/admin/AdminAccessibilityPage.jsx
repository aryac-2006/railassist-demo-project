import React, { useEffect, useState, useCallback } from 'react';
import { Accessibility, CheckCircle2, XCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useStation } from '../../context/StationContext';
import { Badge } from '../../components/common/Badge';

export function AdminAccessibilityPage() {
  const { activeCode, refreshStation } = useStation();
  const [platforms, setPlatforms] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [edges, setEdges] = useState([]);

  const load = useCallback(async () => {
    const [p, f, e] = await Promise.all([
      api.get(`/admin/platforms?stationCode=${activeCode}`),
      api.get(`/admin/facilities?stationCode=${activeCode}`),
      api.get(`/admin/edges?stationCode=${activeCode}`),
    ]);
    setPlatforms(p.data.platforms || []);
    setFacilities(f.data.facilities || []);
    setEdges(e.data.edges || []);
  }, [activeCode]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleFacility = async (fac) => {
    await api.put(`/admin/facilities/${fac._id}`, {
      isAccessible: !fac.isAccessible,
      wheelchairFriendly: !fac.isAccessible,
    });
    await load();
    refreshStation();
  };

  const accEdges = edges.filter((e) => e.isAccessible).length;
  const accFacs = facilities.filter((f) => f.isAccessible).length;
  const pfWithLift = platforms.filter((p) => p.hasLift).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Accessibility Information Management</h1>
        <p className="text-sm text-slate-600">
          Control step-free lifts, wheelchair ramps, and facility accessibility attributes used by A* routing.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">Platforms with Lift</div>
          <div className="mt-1 font-mono text-2xl font-bold text-emerald-700">{pfWithLift} / {platforms.length}</div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">Accessible Facilities</div>
          <div className="mt-1 font-mono text-2xl font-bold text-rail-700">{accFacs} / {facilities.length}</div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase text-slate-500">Step-Free Graph Edges</div>
          <div className="mt-1 font-mono text-2xl font-bold text-navy-900">{accEdges} / {edges.length}</div>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-navy-900">
          <Accessibility className="h-5 w-5 text-emerald-600" /> Facility Wheelchair Accessibility
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {facilities.map((fac) => (
            <button
              key={fac._id}
              onClick={() => toggleFacility(fac)}
              className={`flex items-center justify-between rounded-lg border p-3 text-left transition ${
                fac.isAccessible ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-navy-900">{fac.name}</p>
                <p className="text-[11px] capitalize text-slate-500">{fac.type.replace(/_/g, ' ')}</p>
              </div>
              {fac.isAccessible ? (
                <Badge variant="green"><CheckCircle2 className="h-3.5 w-3.5" /> Accessible</Badge>
              ) : (
                <Badge variant="amber"><XCircle className="h-3.5 w-3.5" /> Non-step-free</Badge>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
