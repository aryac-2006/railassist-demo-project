import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { useStation } from '../../context/StationContext';
import { StationMap } from '../../components/map/StationMap';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { humanizeType } from '../../utils/formatters';

export function AdminMapNodesPage() {
  const { activeCode, station, platforms, refreshStation } = useStation();
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [openNode, setOpenNode] = useState(false);
  const [openEdge, setOpenEdge] = useState(false);
  const [nodeForm, setNodeForm] = useState({ nodeKey: '', label: '', type: 'help_desk', floor: 'ground', x: 500, y: 500, isAccessible: true });
  const [edgeForm, setEdgeForm] = useState({ fromNode: '', toNode: '', distanceMeters: 25, pathType: 'walkway' });

  const load = useCallback(async () => {
    const [nRes, eRes] = await Promise.all([
      api.get(`/admin/nodes?stationCode=${activeCode}`),
      api.get(`/admin/edges?stationCode=${activeCode}`),
    ]);
    setNodes(nRes.data.nodes || []);
    setEdges(eRes.data.edges || []);
  }, [activeCode]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAddNode = async (e) => {
    e.preventDefault();
    await api.post('/admin/nodes', { ...nodeForm, stationCode: activeCode });
    setOpenNode(false);
    setNodeForm({ nodeKey: '', label: '', type: 'help_desk', floor: 'ground', x: 500, y: 500, isAccessible: true });
    await load();
    refreshStation();
  };

  const handleAddEdge = async (e) => {
    e.preventDefault();
    await api.post('/admin/edges', { ...edgeForm, stationCode: activeCode });
    setOpenEdge(false);
    setEdgeForm({ fromNode: '', toNode: '', distanceMeters: 25, pathType: 'walkway' });
    await load();
    refreshStation();
  };

  const handleDeleteNode = async (id) => {
    await api.delete(`/admin/nodes/${id}`);
    await load();
    refreshStation();
  };

  const handleDeleteEdge = async (id) => {
    await api.delete(`/admin/edges/${id}`);
    await load();
    refreshStation();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Station Map, Nodes &amp; Paths</h1>
          <p className="text-sm text-slate-600">
            Manage the A* navigation graph ({nodes.length} nodes, {edges.length} edges) for {activeCode}.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setOpenNode(true)} className="btn-primary text-xs">
            <Plus className="h-4 w-4" /> Add Node
          </button>
          <button onClick={() => setOpenEdge(true)} className="btn-navy text-xs">
            <Plus className="h-4 w-4" /> Connect Edge
          </button>
        </div>
      </div>

      <StationMap
        station={station}
        nodes={nodes}
        edges={edges}
        platforms={platforms}
        heightClass="h-[380px]"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5 text-sm font-bold text-navy-900">
            Navigation Nodes ({nodes.length})
          </div>
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {nodes.map((n) => (
              <div key={n._id} className="flex items-center justify-between px-4 py-2.5 text-xs">
                <div>
                  <span className="font-semibold text-navy-900">{n.label}</span>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {n.nodeKey} &bull; ({n.x}, {n.y}) &bull; {n.floor}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="slate">{humanizeType(n.type)}</Badge>
                  <button onClick={() => handleDeleteNode(n._id)} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-3.5 text-sm font-bold text-navy-900">
            Navigation Edges ({edges.length})
          </div>
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {edges.map((ed) => (
              <div key={ed._id} className="flex items-center justify-between px-4 py-2.5 text-xs">
                <div>
                  <span className="font-mono font-semibold text-navy-900">
                    {ed.fromNode} ↔ {ed.toNode}
                  </span>
                  <div className="text-[11px] text-slate-500">
                    {ed.distanceMeters}m &bull; {ed.pathType}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={ed.isBlocked ? 'red' : ed.isAccessible ? 'green' : 'amber'}>
                    {ed.isBlocked ? 'Blocked' : ed.isAccessible ? 'Accessible' : 'Stairs/Esc'}
                  </Badge>
                  <button onClick={() => handleDeleteEdge(ed._id)} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal open={openNode} title="Add Navigation Node" onClose={() => setOpenNode(false)}>
        <form onSubmit={handleAddNode} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Node Key</label>
              <input required className="input-field font-mono" value={nodeForm.nodeKey} onChange={(e) => setNodeForm({ ...nodeForm, nodeKey: e.target.value })} placeholder="pune-kiosk-1" />
            </div>
            <div>
              <label className="label-text">Type</label>
              <select className="input-field" value={nodeForm.type} onChange={(e) => setNodeForm({ ...nodeForm, type: e.target.value })}>
                <option value="help_desk">Help Desk</option>
                <option value="washroom">Washroom</option>
                <option value="food_court">Food Court</option>
                <option value="water_booth">Water Booth</option>
                <option value="waiting_room">Waiting Room</option>
                <option value="lift">Lift</option>
                <option value="ramp">Ramp</option>
                <option value="entrance">Entrance</option>
                <option value="exit">Exit</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label-text">Label</label>
            <input required className="input-field" value={nodeForm.label} onChange={(e) => setNodeForm({ ...nodeForm, label: e.target.value })} placeholder="New Info Kiosk" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label-text">Floor</label>
              <select className="input-field" value={nodeForm.floor} onChange={(e) => setNodeForm({ ...nodeForm, floor: e.target.value })}>
                <option value="ground">Ground</option>
                <option value="fob">FOB</option>
              </select>
            </div>
            <div>
              <label className="label-text">X (0–1000)</label>
              <input type="number" required className="input-field" value={nodeForm.x} onChange={(e) => setNodeForm({ ...nodeForm, x: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label-text">Y (0–620)</label>
              <input type="number" required className="input-field" value={nodeForm.y} onChange={(e) => setNodeForm({ ...nodeForm, y: Number(e.target.value) })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpenNode(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save Node</button>
          </div>
        </form>
      </Modal>

      <Modal open={openEdge} title="Connect Path Edge" onClose={() => setOpenEdge(false)}>
        <form onSubmit={handleAddEdge} className="space-y-3">
          <div>
            <label className="label-text">From Node</label>
            <select required className="input-field" value={edgeForm.fromNode} onChange={(e) => setEdgeForm({ ...edgeForm, fromNode: e.target.value })}>
              <option value="">Select node...</option>
              {nodes.map((n) => <option key={n.nodeKey} value={n.nodeKey}>{n.label} ({n.nodeKey})</option>)}
            </select>
          </div>
          <div>
            <label className="label-text">To Node</label>
            <select required className="input-field" value={edgeForm.toNode} onChange={(e) => setEdgeForm({ ...edgeForm, toNode: e.target.value })}>
              <option value="">Select node...</option>
              {nodes.map((n) => <option key={n.nodeKey} value={n.nodeKey}>{n.label} ({n.nodeKey})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Distance (meters)</label>
              <input type="number" required min="1" className="input-field" value={edgeForm.distanceMeters} onChange={(e) => setEdgeForm({ ...edgeForm, distanceMeters: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label-text">Path Type</label>
              <select className="input-field" value={edgeForm.pathType} onChange={(e) => setEdgeForm({ ...edgeForm, pathType: e.target.value })}>
                <option value="walkway">Walkway</option>
                <option value="platform_walk">Platform Walk</option>
                <option value="fob_bridge">FOB Bridge</option>
                <option value="lift">Lift</option>
                <option value="ramp">Ramp</option>
                <option value="stairs">Stairs</option>
                <option value="escalator">Escalator</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpenEdge(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create Edge</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
