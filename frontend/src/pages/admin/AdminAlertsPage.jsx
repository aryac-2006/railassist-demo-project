import React, { useEffect, useState, useCallback } from 'react';
import { BellRing, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { useStation } from '../../context/StationContext';
import { Badge } from '../../components/common/Badge';
import { formatTimeAgo } from '../../utils/formatters';

export function AdminAlertsPage() {
  const { activeCode, refreshStation } = useStation();
  const [alerts, setAlerts] = useState([]);
  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'platform_change',
    severity: 'warning',
    relatedTrainNumber: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    const { data } = await api.get(`/admin/alerts?stationCode=${activeCode}`);
    setAlerts(data.alerts || []);
  }, [activeCode]);

  useEffect(() => {
    load();
  }, [load]);

  const handlePublish = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/admin/alerts', { ...form, stationCode: activeCode });
      setForm({ title: '', message: '', type: 'platform_change', severity: 'warning', relatedTrainNumber: '' });
      await load();
      refreshStation();
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (al) => {
    await api.put(`/admin/alerts/${al._id}`, { active: !al.active });
    await load();
    refreshStation();
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/alerts/${id}`);
    await load();
    refreshStation();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Platform &amp; Train Alert Management</h1>
        <p className="text-sm text-slate-600">
          Published alerts are broadcast live to all connected passengers at <span className="font-mono font-semibold">{activeCode}</span> via Socket.IO.
        </p>
      </div>

      <form onSubmit={handlePublish} className="card space-y-4 p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="label-text">Alert Title</label>
            <input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Platform Change: 12124 Deccan Queen" />
          </div>
          <div>
            <label className="label-text">Alert Type</label>
            <select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="platform_change">Platform Change</option>
              <option value="delay">Train Delay</option>
              <option value="crowd">Crowd Advisory</option>
              <option value="facility">Facility Update</option>
              <option value="safety">Safety Notice</option>
              <option value="general">General</option>
            </select>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="label-text">Message</label>
            <input required className="input-field" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Clear passenger instruction..." />
          </div>
          <div>
            <label className="label-text">Severity</label>
            <select className="input-field" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>
        <button type="submit" disabled={submitting} className="btn-primary">
          <BellRing className="h-4 w-4" />
          {submitting ? 'Broadcasting...' : 'Broadcast Live Alert'}
        </button>
      </form>

      <div className="card divide-y divide-slate-100">
        {alerts.map((al) => (
          <div key={al._id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-navy-900">{al.title}</span>
                <Badge variant={al.severity === 'critical' ? 'red' : al.severity === 'warning' ? 'amber' : 'blue'}>{al.severity}</Badge>
                <Badge variant={al.active ? 'green' : 'slate'}>{al.active ? 'Active' : 'Archived'}</Badge>
              </div>
              <p className="mt-1 text-xs text-slate-600">{al.message}</p>
              <p className="mt-1 text-[11px] text-slate-400">{al.createdBy} &bull; {formatTimeAgo(al.createdAt)}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button onClick={() => handleToggle(al)} className="btn-secondary py-1.5 text-xs">
                {al.active ? 'Deactivate' : 'Activate'}
              </button>
              <button onClick={() => handleDelete(al._id)} className="rounded p-2 text-slate-400 hover:bg-red-50 hover:text-red-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
