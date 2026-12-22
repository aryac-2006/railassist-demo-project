import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Ban, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { useStation } from '../../context/StationContext';
import { Badge } from '../../components/common/Badge';

export function AdminBlockedPathsPage() {
  const { activeCode, refreshStation } = useStation();
  const [edges, setEdges] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [blockedPaths, setBlockedPaths] = useState([]);
  const [selectedEdgeKey, setSelectedEdgeKey] = useState('');
  const [reason, setReason] = useState('Maintenance / cleaning in progress');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    const [eRes, nRes, bRes] = await Promise.all([
      api.get(`/admin/edges?stationCode=${activeCode}`),
      api.get(`/admin/nodes?stationCode=${activeCode}`),
      api.get(`/admin/blocked-paths?stationCode=${activeCode}`),
    ]);
    setEdges(eRes.data.edges || []);
    setNodes(nRes.data.nodes || []);
    setBlockedPaths(bRes.data.blockedPaths || []);
  }, [activeCode]);

  useEffect(() => {
    load();
  }, [load]);

  const nodeLabel = useMemo(() => {
    const m = new Map();
    nodes.forEach((n) => m.set(n.nodeKey, n.label));
    return (key) => m.get(key) || key;
  }, [nodes]);

  const openEdges = useMemo(() => edges.filter((e) => !e.isBlocked), [edges]);

  const handleBlock = async (e) => {
    e.preventDefault();
    if (!selectedEdgeKey) return;
    setSubmitting(true);
    try {
      await api.post('/admin/blocked-paths/block', {
        stationCode: activeCode,
        edgeKey: selectedEdgeKey,
        reason,
      });
      setSelectedEdgeKey('');
      await load();
      refreshStation();
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnblock = async (edgeKey) => {
    await api.post('/admin/blocked-paths/unblock', { stationCode: activeCode, edgeKey });
    await load();
    refreshStation();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Block &amp; Unblock Station Paths</h1>
        <p className="text-sm text-slate-600">
          Blocking a path immediately updates the live station map via Socket.IO and forces A* routing to compute alternate corridors.
        </p>
      </div>

      <form onSubmit={handleBlock} className="card grid gap-4 p-5 md:grid-cols-12 md:items-end">
        <div className="md:col-span-5">
          <label className="label-text">Select Corridor / Edge to Block</label>
          <select
            required
            value={selectedEdgeKey}
            onChange={(e) => setSelectedEdgeKey(e.target.value)}
            className="input-field"
          >
            <option value="">Choose an open pathway...</option>
            {openEdges.map((edge) => (
              <option key={edge.edgeKey} value={edge.edgeKey}>
                {nodeLabel(edge.fromNode)} ↔ {nodeLabel(edge.toNode)} ({edge.pathType}, {edge.distanceMeters}m)
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-5">
          <label className="label-text">Closure Reason</label>
          <input
            type="text"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Lift servicing, crowd diversion..."
            className="input-field"
          />
        </div>
        <div className="md:col-span-2">
          <button type="submit" disabled={submitting || !selectedEdgeKey} className="btn-danger w-full">
            <Ban className="h-4 w-4" /> Block Path
          </button>
        </div>
      </form>

      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-bold text-navy-900">Path Closure Log ({blockedPaths.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Corridor</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Blocked By</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {blockedPaths.map((bp) => (
                <tr key={bp._id}>
                  <td className="px-5 py-3.5 font-semibold text-navy-900">
                    {bp.fromLabel} &harr; {bp.toLabel}
                    <div className="font-mono text-[10px] text-slate-400">{bp.edgeKey}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-700">{bp.reason}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">{bp.blockedBy}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant={bp.active ? 'red' : 'green'}>
                      {bp.active ? 'Blocked' : 'Reopened'}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {bp.active && (
                      <button
                        onClick={() => handleUnblock(bp.edgeKey)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Unblock
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {blockedPaths.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">
                    No blocked paths recorded for this station.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
