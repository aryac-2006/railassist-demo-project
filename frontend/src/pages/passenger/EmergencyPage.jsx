import React, { useState, useEffect, useMemo } from 'react';
import { AlertTriangle, Phone, ShieldAlert, CheckCircle2, Send, Accessibility } from 'lucide-react';
import { useStation } from '../../context/StationContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { api } from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { formatDateTime } from '../../utils/formatters';

export function EmergencyPage() {
  const { activeCode, station, nodes, currentCheckpoint } = useStation();
  const { user, isAuthenticated } = useAuth();
  const { t, localize } = useLanguage();

  const [form, setForm] = useState({
    reporterName: user?.name || '',
    contactPhone: user?.phone || '',
    category: 'medical',
    locationNodeKey: currentCheckpoint?.nodeKey || '',
    locationLabel: currentCheckpoint?.label || '',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');
  const [myReports, setMyReports] = useState([]);

  const selectableNodes = useMemo(
    () => [...nodes].filter((n) => n.type !== 'walkway').sort((a, b) => a.label.localeCompare(b.label)),
    [nodes]
  );

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        reporterName: prev.reporterName || user.name,
        contactPhone: prev.contactPhone || user.phone || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (isAuthenticated) {
      api
        .get('/emergencies/mine')
        .then((res) => setMyReports(res.data.reports || []))
        .catch(() => {});
    }
  }, [isAuthenticated, successMsg]);

  const handleLocationChange = (nodeKey) => {
    const found = nodes.find((n) => n.nodeKey === nodeKey);
    setForm((prev) => ({
      ...prev,
      locationNodeKey: nodeKey,
      locationLabel: found ? found.label : prev.locationLabel,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccessMsg('');
    try {
      const { data } = await api.post('/emergencies', {
        ...form,
        stationCode: activeCode,
      });
      setSuccessMsg(
        `Report #${String(data.report._id).slice(-6).toUpperCase()} recorded in the RailAssist Admin Portal. ${data.disclaimer}`
      );
      setForm((prev) => ({ ...prev, description: '' }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          {t.emergency.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {station ? localize(station, 'name') : ''} &bull; {t.emergency.subtitle}
        </p>
      </div>

      {/* Honest limitation banner */}
      <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
        <p className="leading-relaxed">{t.emergency.disclaimer}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form */}
        <div className="card p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-navy-900">Log Assistance / Emergency Report</h2>

          {successMsg && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Your Name</label>
                <input
                  type="text"
                  required
                  value={form.reporterName}
                  onChange={(e) => setForm({ ...form, reporterName: e.target.value })}
                  placeholder="Enter full name"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Contact Phone</label>
                <input
                  type="tel"
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  placeholder="+91 98XXX XXXXX"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Assistance Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="input-field"
                >
                  <option value="medical">Medical Emergency</option>
                  <option value="security">Security / RPF Concern</option>
                  <option value="accessibility_help">Wheelchair / Accessibility Help</option>
                  <option value="lost_person">Missing Person / Child</option>
                  <option value="fire_hazard">Fire / Safety Hazard</option>
                  <option value="other">Other Assistance</option>
                </select>
              </div>
              <div>
                <label className="label-text">Station Location</label>
                <select
                  value={form.locationNodeKey}
                  onChange={(e) => handleLocationChange(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select nearby node...</option>
                  {selectableNodes.map((n) => (
                    <option key={n.nodeKey} value={n.nodeKey}>
                      {localize(n, 'label')}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label-text">Location Description</label>
              <input
                type="text"
                required
                value={form.locationLabel}
                onChange={(e) => setForm({ ...form, locationLabel: e.target.value })}
                placeholder="e.g. Near Platform 2 Coach B3"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Details of Assistance Needed</label>
              <textarea
                rows={4}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe the situation clearly so the station desk can review it..."
                className="input-field"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-danger w-full">
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting...' : t.emergency.submit}
            </button>
          </form>
        </div>

        {/* Official Helplines */}
        <div className="space-y-4 lg:col-span-5">
          <div className="card bg-navy-900 p-6 text-white">
            <h3 className="text-base font-bold">Official Indian Railway Helplines</h3>
            <p className="mt-1 text-xs text-navy-200">
              For real emergencies, contact official authorities directly by phone:
            </p>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-lg bg-white/10 p-3.5">
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-rail-200" />
                  <div>
                    <div className="text-xs font-semibold text-navy-200">Rail Madad / Enquiry</div>
                    <div className="text-sm font-bold">Integrated Railway Helpline</div>
                  </div>
                </div>
                <span className="font-mono text-2xl font-extrabold">139</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-white/10 p-3.5">
                <div className="flex items-center gap-3">
                  <ShieldAlert className="h-5 w-5 text-amber-300" />
                  <div>
                    <div className="text-xs font-semibold text-navy-200">Security Assistance</div>
                    <div className="text-sm font-bold">RPF Helpline</div>
                  </div>
                </div>
                <span className="font-mono text-2xl font-extrabold">182</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-white/10 p-3.5">
                <div className="flex items-center gap-3">
                  <Accessibility className="h-5 w-5 text-emerald-300" />
                  <div>
                    <div className="text-xs font-semibold text-navy-200">On-Station Desk</div>
                    <div className="text-sm font-bold">PF-1 Medical &amp; Help Room</div>
                  </div>
                </div>
                <span className="text-xs font-bold uppercase text-emerald-300">24x7</span>
              </div>
            </div>
          </div>

          {isAuthenticated && (
            <div className="card p-5">
              <h3 className="text-sm font-bold text-navy-900">Your Recent Reports</h3>
              {myReports.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">You have not submitted any reports yet.</p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {myReports.map((r) => (
                    <div key={r._id} className="rounded-lg border border-slate-200 p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold capitalize text-navy-900">
                          {r.category.replace(/_/g, ' ')}
                        </span>
                        <Badge variant={r.status === 'resolved' ? 'green' : 'amber'}>
                          {r.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-slate-600">{r.locationLabel}</p>
                      <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(r.createdAt)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
