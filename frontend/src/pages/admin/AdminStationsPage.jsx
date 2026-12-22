import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { useStation } from '../../context/StationContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export function AdminStationsPage() {
  const { refreshStations } = useStation();
  const [stations, setStations] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    name: '',
    city: '',
    state: 'Maharashtra',
    zone: 'Central Railway (CR)',
    totalPlatforms: 4,
    description: '',
  });
  const [error, setError] = useState('');

  const load = async () => {
    const { data } = await api.get('/admin/stations');
    setStations(data.stations || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/stations', form);
      setOpen(false);
      setForm({ code: '', name: '', city: '', state: 'Maharashtra', zone: 'Central Railway (CR)', totalPlatforms: 4, description: '' });
      await load();
      refreshStations();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this station?')) return;
    await api.delete(`/admin/stations/${id}`);
    await load();
    refreshStations();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Station Management</h1>
          <p className="text-sm text-slate-600">Add and configure railway stations in RailAssist.</p>
        </div>
        <button onClick={() => setOpen(true)} className="btn-primary text-xs">
          <Plus className="h-4 w-4" /> Add Station
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-4 py-3">Station Name</th>
                <th className="px-4 py-3">City / State</th>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Platforms</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {stations.map((s) => (
                <tr key={s._id}>
                  <td className="px-5 py-3.5 font-mono font-bold text-rail-700">{s.code}</td>
                  <td className="px-4 py-3.5 font-semibold text-navy-900">{s.name}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{s.city}, {s.state}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{s.zone}</td>
                  <td className="px-4 py-3.5 font-mono text-xs">{s.totalPlatforms}</td>
                  <td className="px-4 py-3.5"><Badge variant={s.isActive ? 'green' : 'slate'}>{s.isActive ? 'Active' : 'Inactive'}</Badge></td>
                  <td className="px-5 py-3.5 text-right">
                    <button onClick={() => handleDelete(s._id)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} title="Add New Station" onClose={() => setOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3.5">
          {error && <p className="rounded bg-red-50 p-2 text-xs text-red-700">{error}</p>}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Station Code</label>
              <input required className="input-field font-mono uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="CSMT" />
            </div>
            <div>
              <label className="label-text">Total Platforms</label>
              <input type="number" min="1" className="input-field" value={form.totalPlatforms} onChange={(e) => setForm({ ...form, totalPlatforms: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label-text">Station Name</label>
            <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Chhatrapati Shivaji Maharaj Terminus" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">City</label>
              <input required className="input-field" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div>
              <label className="label-text">State</label>
              <input required className="input-field" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea rows={2} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create Station</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
