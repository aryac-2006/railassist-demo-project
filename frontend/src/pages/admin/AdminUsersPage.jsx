import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Badge } from '../../components/common/Badge';
import { formatDateTime } from '../../utils/formatters';

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);

  const load = async () => {
    const { data } = await api.get('/admin/users');
    setUsers(data.users || []);
  };

  useEffect(() => {
    load();
  }, []);

  const updateUser = async (id, patch) => {
    await api.put(`/admin/users/${id}`, patch);
    await load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">User Management</h1>
        <p className="text-sm text-slate-600">Manage registered passengers and administrator accounts.</p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Language</th>
                <th className="px-4 py-3">Accessibility</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-navy-900">{u.name}</div>
                    <div className="text-xs text-slate-500">{u.email}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={u.role === 'admin' ? 'navy' : 'blue'}>{u.role}</Badge>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs uppercase">{u.preferredLanguage || 'en'}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant={u.accessibilityNeeded ? 'green' : 'slate'}>
                      {u.accessibilityNeeded ? 'Step-Free' : 'Standard'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">{formatDateTime(u.createdAt)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => updateUser(u._id, { active: u.active === false })}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      {u.active === false ? 'Activate' : 'Active'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
