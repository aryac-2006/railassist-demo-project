import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, History, Accessibility, Save, Trash2, Navigation, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { api } from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { formatDuration, formatDateTime } from '../../utils/formatters';

export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { setLang } = useLanguage();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    preferredLanguage: user?.preferredLanguage || 'en',
    accessibilityNeeded: Boolean(user?.accessibilityNeeded),
  });
  const [history, setHistory] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api
      .get('/auth/history')
      .then((res) => setHistory(res.data.history || []))
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const updated = await updateProfile(form);
      setLang(updated.preferredLanguage || 'en');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteHistory = async (id) => {
    await api.delete(`/auth/history/${id}`);
    setHistory((prev) => prev.filter((item) => item._id !== id));
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-white">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-navy-900">{user?.name}</h1>
            <p className="text-xs text-slate-500">
              {user?.email} &bull; <span className="capitalize font-semibold">{user?.role}</span>
            </p>
          </div>
        </div>
        {user?.accessibilityNeeded && (
          <Badge variant="green">
            <Accessibility className="h-3.5 w-3.5" /> Step-Free Default Active
          </Badge>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-navy-900">Profile &amp; Preferences</h2>
          <form onSubmit={handleSave} className="mt-4 space-y-4">
            <div>
              <label className="label-text">Full Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Preferred Language</label>
              <select
                value={form.preferredLanguage}
                onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
                className="input-field"
              >
                <option value="en">English</option>
                <option value="hi">Hindi (हिन्दी)</option>
                <option value="mr">Marathi (मराठी)</option>
              </select>
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-navy-900">
              <input
                type="checkbox"
                checked={form.accessibilityNeeded}
                onChange={(e) => setForm({ ...form, accessibilityNeeded: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600"
              />
              Prefer step-free routes (lifts &amp; ramps)
            </label>

            {saved && (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Preferences saved successfully.
              </div>
            )}

            <button type="submit" disabled={saving} className="btn-primary w-full">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        <div className="card p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-navy-900">
              <History className="h-5 w-5 text-rail-600" /> Navigation History ({history.length})
            </h2>
            <Link to="/navigate" className="text-xs font-semibold text-rail-600 hover:underline">
              New Route &rarr;
            </Link>
          </div>
          {history.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              Your calculated A* routes will appear here automatically.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {history.map((item) => (
                <li key={item._id} className="flex items-center justify-between gap-3 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-900">
                      {item.fromLabel} &rarr; {item.toLabel}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <Badge variant="slate">{item.stationCode}</Badge>
                      <span className="font-mono">{item.distanceMeters}m</span>
                      <span>&bull; {formatDuration(item.estimatedSeconds)}</span>
                      {item.accessibleOnly && <Badge variant="green">Step-Free</Badge>}
                      <span>&bull; {formatDateTime(item.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Link
                      to={`/navigate?from=${encodeURIComponent(item.fromNodeKey)}&to=${encodeURIComponent(item.toNodeKey)}&accessible=${item.accessibleOnly}`}
                      className="rounded-lg bg-rail-50 p-2 text-rail-700 hover:bg-rail-100"
                      title="Repeat route"
                    >
                      <Navigation className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => handleDeleteHistory(item._id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      title="Remove"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
