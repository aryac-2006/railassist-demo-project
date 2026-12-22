import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { useStation } from '../../context/StationContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { humanizeType } from '../../utils/formatters';

export function AdminFacilitiesPage() {
  const { activeCode, nodes, refreshStation } = useStation();
  const [facilities, setFacilities] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'washroom', floor: 'ground', nodeKey: '', hours: '24 Hours', isAccessible: true });

  const load = useCallback(async () => {
    const { data } = await api.get(`/admin/facilities?stationCode=${activeCode}`);
    setFacilities(data.facilities || []);
  }, [activeCode]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/admin/facilities', { ...form, stationCode: activeCode });
    setOpen(false);
    setForm({ name: '', type: 'washroom', floor: 'ground', nodeKey: '', hours: '24 Hours', isAccessible: true });
    await load();
    refreshStation();
  };

  const handleStatusToggle = async (fac) => {
    const next = fac.status === 'open' ? 'maintenance' : 'open';
    await api.put(`/admin/facilities/${fac._id}`, { status: next });
    await load();
    refreshStation();
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/facilities/${id}`);
    await load();
    refreshStation();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Facility Management</h1>
          <p className="text-sm text-slate-600">Manage station amenities, opening hours, and availability.</p>
        </div>
        <button onClick={() => setOpen(true)} className="btn-primary text-xs">
          <Plus className="h-4 w-4" /> Add Facility
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Facility</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3">Accessible</th>
                <th className="px-4 py-3">Hours</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {facilities.map((f) => (
                <tr key={f._id}>
                  <td className="px-5 py-3.5 font-semibold text-navy-900">{f.name}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{humanizeType(f.type)}</td>
                  <td className="px-4 py-3.5 text-xs capitalize text-slate-600">{f.floor}</td>
                  <td className="px-4 py-3.5"><Badge variant={f.isAccessible ? 'green' : 'amber'}>{f.isAccessible ? 'Yes' : 'No'}</Badge></td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{f.hours}</td>
                  <td className="px-4 py-3.5">
                    <button onClick={() => handleStatusToggle(f)}>
                      <Badge variant={f.status === 'open' ? 'green' : 'amber'}>{f.status}</Badge>
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button onClick={() => handleDelete(f._id)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} title="Add Station Facility" onClose={() => setOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3">
          <div>
            <label className="label-text">Facility Name</label>
            <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Executive Waiting Lounge" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Type</label>
              <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="washroom">Washroom</option>
                <option value="waiting_room">Waiting Room</option>
                <option value="food_court">Food Court</option>
                <option value="ticket_counter">Ticket Counter</option>
                <option value="water_booth">Water Booth</option>
                <option value="medical">Medical</option>
                <option value="atm">ATM</option>
                <option value="lift">Lift</option>
              </select>
            </div>
            <div>
              <label className="label-text">Operating Hours</label>
              <input className="input-field" value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label-text">Linked Map Node</label>
            <select required className="input-field" value={form.nodeKey} onChange={(e) => setForm({ ...form, nodeKey: e.target.value })}>
              <option value="">Select node...</option>
              {nodes.map((n) => <option key={n.nodeKey} value={n.nodeKey}>{n.label}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-navy-900">
            <input type="checkbox" checked={form.isAccessible} onChange={(e) => setForm({ ...form, isAccessible: e.target.checked })} className="h-4 w-4" />
            Wheelchair Accessible
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create Facility</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
