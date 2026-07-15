import { useState, useEffect } from 'react';
import api from '../api/axios';
import StatsCard from '../components/StatsCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { format, subDays } from 'date-fns';
import { HiOutlineDownload } from 'react-icons/hi';

const PALETTE = ['#6366f1', '#818cf8', '#a78bfa', '#c4b5fd', '#4f46e5', '#7c3aed'];

export default function AdminReports() {
  const [stats, setStats] = useState(null);
  const [util, setUtil] = useState([]);
  const [loading, setLoading] = useState(true);
  const range = { start: format(subDays(new Date(), 30), 'yyyy-MM-dd'), end: format(new Date(), 'yyyy-MM-dd') };

  useEffect(() => {
    Promise.all([api.get('/reports/stats'), api.get('/reports/utilisation', { params: range })])
      .then(([s, u]) => { setStats(s.data.data); setUtil(u.data.data); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const exportCsv = () => { window.open(`http://localhost:5000/api/reports/events/export?format=csv&token=${localStorage.getItem('accessToken')}`, '_blank'); };

  if (loading) return <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="page-header">Reports</h1><p className="page-subtitle">Analytics and resource utilisation data.</p></div>
        <button onClick={exportCsv} className="btn-secondary flex items-center gap-1.5 text-[13px]"><HiOutlineDownload className="w-4 h-4" />Export CSV</button>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatsCard title="Events" value={stats.events.total_events} icon="📅" color="indigo" />
          <StatsCard title="Approved" value={stats.events.approved_count} icon="✓" color="green" />
          <StatsCard title="Rejected" value={stats.events.rejected_count} icon="✕" color="red" />
          <StatsCard title="Blocked" value={stats.conflicts_blocked} icon="⊘" color="amber" />
        </div>
      )}

      <div className="card p-5">
        <p className="section-label mb-4">Resource Utilisation — Last 30 Days</p>
        {util.length > 0 ? (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={util} margin={{ top: 5, right: 10, left: -10, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} angle={-40} textAnchor="end" height={60} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #1e293b', borderRadius: '6px', fontSize: '12px', color: '#e2e8f0' }} />
              <Bar dataKey="utilisation_percent" radius={[3, 3, 0, 0]}>
                {util.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : <p className="text-[13px] text-gray-600 text-center py-8">No data for this period.</p>}
      </div>
    </div>
  );
}
