import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import StatsCard from '../components/StatsCard';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime } from '../utils/formatters';
import { HiOutlineCalendar, HiOutlineCube, HiOutlineUsers, HiOutlineShieldCheck, HiArrowRight } from 'react-icons/hi';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentEvents, setRecentEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const evRes = await api.get('/events', { params: user.role === 'admin' ? {} : { my: 'true' } });
        setRecentEvents(evRes.data.data.slice(0, 6));
        if (user.role === 'admin') {
          const stRes = await api.get('/reports/stats');
          setStats(stRes.data.data);
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user.role]);

  if (loading) {
    return <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="page-header">Welcome back, {user.name.split(' ')[0]}</h1>
        <p className="page-subtitle">Here's an overview of your events and resources.</p>
      </div>

      {/* Admin Stats */}
      {user.role === 'admin' && stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard title="Total Events" value={stats.events.total_events} icon={<HiOutlineCalendar className="w-5 h-5" />} color="indigo" />
          <StatsCard title="Pending" value={stats.events.pending_count} icon={<HiOutlineShieldCheck className="w-5 h-5" />} color="amber" />
          <StatsCard title="Resources" value={stats.resources.total_resources} icon={<HiOutlineCube className="w-5 h-5" />} color="green" />
          <StatsCard title="Users" value={stats.users.total_users} icon={<HiOutlineUsers className="w-5 h-5" />} color="blue" />
        </div>
      )}

      {/* Quick actions for students/faculty */}
      {(user.role === 'student' || user.role === 'faculty') && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { to: '/events/create', label: 'Create Event', desc: 'Schedule a new event', icon: HiOutlineCalendar, accent: 'text-indigo-400' },
            { to: '/resources', label: 'Resources', desc: 'Check availability', icon: HiOutlineCube, accent: 'text-emerald-400' },
            { to: '/events', label: 'My Events', desc: 'View submissions', icon: HiOutlineCalendar, accent: 'text-blue-400' },
          ].map((a) => (
            <Link key={a.to} to={a.to} className="card-interactive p-4 flex items-center gap-3 group">
              <a.icon className={`w-5 h-5 ${a.accent}`} />
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-gray-200">{a.label}</p>
                <p className="text-[11px] text-gray-500">{a.desc}</p>
              </div>
              <HiArrowRight className="w-3.5 h-3.5 text-gray-600 group-hover:text-gray-400 transition-colors" />
            </Link>
          ))}
        </div>
      )}

      {/* Recent Events */}
      <div className="card">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-800">
          <span className="text-[13px] font-semibold text-white">
            {user.role === 'admin' ? 'Recent Events' : 'Your Recent Events'}
          </span>
          <Link to="/events" className="text-[12px] text-indigo-400 hover:text-indigo-300 font-medium">
            View all →
          </Link>
        </div>

        {recentEvents.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-[13px] text-gray-600">No events yet.</p>
            {(user.role === 'student' || user.role === 'faculty') && (
              <Link to="/events/create" className="text-[12px] text-indigo-400 hover:text-indigo-300 mt-1 inline-block">
                Create your first event →
              </Link>
            )}
          </div>
        ) : (
          <div>
            {recentEvents.map((ev) => (
              <Link key={ev.id} to={`/events/${ev.id}`} className="flex items-center justify-between px-5 py-3 border-b border-gray-800/40 last:border-b-0 hover:bg-gray-800/20 transition-colors">
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-gray-200 truncate">{ev.title}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">{formatDateTime(ev.start_dt)} · {ev.organiser_name}</p>
                </div>
                <StatusBadge status={ev.status} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
