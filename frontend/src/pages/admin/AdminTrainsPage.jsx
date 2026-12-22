import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { useStation } from '../../context/StationContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export function AdminTrainsPage() {
  const { activeCode, platforms, refreshStation } = useStation();
  const [trains, setTrains] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    trainNumber: '',
    name: '',
    origin: '',
    destination: '',
    scheduledDeparture: '14:30',
    platformCode: 'PF-1',
    trainType: 'Superfast Express',
    minutesToDeparture: 25,
    status: 'on_time',
  });

  const load = useCallback(async () => {
    const { data } = await api.get(`/admin/trains?stationCode=${activeCode}`);
    setTrains(data.trains || []);
  }, [activeCode]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/admin/trains', { ...form, stationCode: activeCode });
    setOpen(false);
    setForm({ trainNumber: '', name: '', origin: '', destination: '', scheduledDeparture: '14:30', platformCode: 'PF-1', trainType: 'Superfast Express', minutesToDeparture: 25, status: 'on_time' });
    await load();
    refreshStation();
  };

  const handleUpdate = async (train, patch) => {
    await api.put(`/admin/trains/${train._id}`, patch);
    await load();
    refreshStation();
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/trains/${id}`);
    await load();
    refreshStation();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Train Information Management</h1>
          <p className="text-sm text-slate-600">
            Changing a train&apos;s platform automatically broadcasts a live Socket.IO platform-change alert to passengers.
          </p>
        </div>
        <button onClick={() => setOpen(true)} className="btn-primary text-xs">
          <Plus className="h-4 w-4" /> Add Sample Train
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Train</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Departure</th>
                <th className="px-4 py-3">Platform</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Delay (m)</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {trains.map((tr) => (
                <tr key={tr._id}>
                  <td className="px-5 py-3.5">
                    <div className="font-mono text-xs font-bold text-rail-700">{tr.trainNumber}</div>
                    <div className="font-semibold text-navy-900">{tr.name}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{tr.origin} → {tr.destination}</td>
                  <td className="px-4 py-3.5 font-mono text-xs font-bold">{tr.expectedDeparture}</td>
                  <td className="px-4 py-3.5">
                    <select
                      value={tr.platformCode}
                      onChange={(e) => handleUpdate(tr, { platformCode: e.target.value })}
                      className="rounded border border-slate-300 px-2 py-1 font-mono text-xs font-bold text-navy-900"
                    >
                      {platforms.map((pf) => (
                        <option key={pf.code} value={pf.code}>{pf.code}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={tr.status}
                      onChange={(e) => handleUpdate(tr, { status: e.target.value })}
                      className="rounded border border-slate-300 px-2 py-1 text-xs font-semibold text-navy-900"
                    >
                      <option value="on_time">On Time</option>
                      <option value="boarding">Boarding</option>
                      <option value="delayed">Delayed</option>
                      <option value="platform_changed">Platform Changed</option>
                      <option value="departed">Departed</option>
                    </select>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={tr.delayMinutes > 0 ? 'amber' : 'green'}>
                      {tr.delayMinutes > 0 ? `+${tr.delayMinutes}m` : '0m'}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button onClick={() => handleDelete(tr._id)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} title="Add Sample Train" onClose={() => setOpen(false)}>
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Train Number</label>
              <input required className="input-field font-mono" value={form.trainNumber} onChange={(e) => setForm({ ...form, trainNumber: e.target.value })} placeholder="12128" />
            </div>
            <div>
              <label className="label-text">Platform</label>
              <select className="input-field" value={form.platformCode} onChange={(e) => setForm({ ...form, platformCode: e.target.value })}>
                {platforms.map((p) => <option key={p.code} value={p.code}>{p.code}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label-text">Train Name</label>
            <input required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Intercity Express" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Origin</label>
              <input required className="input-field" value={form.origin} onChange={(e) => setForm({ ...form, origin: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Destination</label>
              <input required className="input-field" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Sch. Departure</label>
              <input required className="input-field font-mono" value={form.scheduledDeparture} onChange={(e) => setForm({ ...form, scheduledDeparture: e.target.value })} />
            </div>
            <div>
              <label className="label-text">Mins to Departure</label>
              <input type="number" className="input-field" value={form.minutesToDeparture} onChange={(e) => setForm({ ...form, minutesToDeparture: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save Train</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
