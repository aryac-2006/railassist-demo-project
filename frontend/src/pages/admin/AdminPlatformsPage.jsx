import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../../services/api';
import { useStation } from '../../context/StationContext';
import { Badge } from '../../components/common/Badge';

export function AdminPlatformsPage() {
  const { activeCode, refreshStation } = useStation();
  const [platforms, setPlatforms] = useState([]);

  const load = useCallback(async () => {
    const { data } = await api.get(`/admin/platforms?stationCode=${activeCode}`);
    setPlatforms(data.platforms || []);
  }, [activeCode]);

  useEffect(() => {
    load();
  }, [load]);

  const updateField = async (pf, patch) => {
    await api.put(`/admin/platforms/${pf._id}`, patch);
    await load();
    refreshStation();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Platform Management</h1>
        <p className="text-sm text-slate-600">
          Update platform status and accessibility features for <span className="font-mono font-semibold">{activeCode}</span>.
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Platform</th>
                <th className="px-4 py-3">Direction</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-center">Lift</th>
                <th className="px-4 py-3 text-center">Escalator</th>
                <th className="px-4 py-3 text-center">Ramp</th>
                <th className="px-4 py-3 text-center">Tactile Path</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {platforms.map((pf) => (
                <tr key={pf._id}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <Badge variant="navy">{pf.code}</Badge>
                      <span className="font-semibold text-navy-900">{pf.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{pf.direction}</td>
                  <td className="px-4 py-3.5">
                    <select
                      value={pf.status}
                      onChange={(e) => updateField(pf, { status: e.target.value })}
                      className="rounded-md border border-slate-300 px-2 py-1 text-xs font-semibold text-navy-900"
                    >
                      <option value="open">Open</option>
                      <option value="crowded">Crowded</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>
                  {['hasLift', 'hasEscalator', 'hasRamp', 'hasTactilePath'].map((field) => (
                    <td key={field} className="px-4 py-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={Boolean(pf[field])}
                        onChange={(e) => updateField(pf, { [field]: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
