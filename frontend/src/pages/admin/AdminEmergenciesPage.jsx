import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../../services/api';
import { useStation } from '../../context/StationContext';
import { Badge } from '../../components/common/Badge';
import { formatDateTime } from '../../utils/formatters';

export function AdminEmergenciesPage() {
  const { activeCode } = useStation();
  const [reports, setReports] = useState([]);
  const [notesDraft, setNotesDraft] = useState({});

  const load = useCallback(async () => {
    const { data } = await api.get(`/admin/emergencies?stationCode=${activeCode}`);
    setReports(data.emergencies || []);
  }, [activeCode]);

  useEffect(() => {
    load();
  }, [load]);

  const updateReport = async (id, patch) => {
    await api.put(`/admin/emergencies/${id}`, patch);
    await load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Emergency &amp; Assistance Reports</h1>
        <p className="text-sm text-slate-600">
          Review, acknowledge, and resolve assistance reports submitted by passengers inside RailAssist (Demo Desk).
        </p>
      </div>

      <div className="space-y-4">
        {reports.length === 0 ? (
          <div className="card p-8 text-center text-sm text-slate-500">
            No emergency reports recorded for {activeCode}.
          </div>
        ) : (
          reports.map((em) => (
            <div key={em._id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold capitalize text-navy-900">
                      {em.category.replace(/_/g, ' ')} — {em.locationLabel}
                    </h3>
                    <Badge variant={em.priority === 'critical' ? 'red' : em.priority === 'high' ? 'amber' : 'blue'}>
                      {em.priority} priority
                    </Badge>
                    <Badge variant={em.status === 'resolved' ? 'green' : em.status === 'open' ? 'red' : 'amber'}>
                      {em.status}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{em.description}</p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Reporter: <strong className="text-navy-800">{em.reporterName}</strong>
                    {em.contactPhone ? ` (${em.contactPhone})` : ''} &bull; {formatDateTime(em.createdAt)}
                  </p>
                </div>

                <select
                  value={em.status}
                  onChange={(e) => updateReport(em._id, { status: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900"
                >
                  <option value="open">Open</option>
                  <option value="acknowledged">Acknowledged</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row">
                <input
                  type="text"
                  value={notesDraft[em._id] ?? em.adminNotes ?? ''}
                  onChange={(e) => setNotesDraft({ ...notesDraft, [em._id]: e.target.value })}
                  placeholder="Add internal station desk response notes..."
                  className="input-field py-2 text-xs"
                />
                <button
                  onClick={() => updateReport(em._id, { adminNotes: notesDraft[em._id] ?? em.adminNotes })}
                  className="btn-secondary shrink-0 py-2 text-xs"
                >
                  Save Note
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
