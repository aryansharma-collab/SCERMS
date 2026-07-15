import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime } from '../utils/formatters';
import { HiOutlineSearch, HiOutlinePlusCircle } from 'react-icons/hi';

export default function Events() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showMine, setShowMine] = useState(user.role !== 'admin');

  useEffect(() => {
    const params = {};
    if (showMine) params.my = 'true';
    if (filter !== 'all') params.status = filter;
    api.get('/events', { params }).then((r) => setEvents(r.data.data)).catch(console.error).finally(() => setLoading(false));
  }, [filter, showMine]);

  const filtered = events.filter((e) => e.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-header">Events</h1>
          <p className="page-subtitle">{showMine ? 'Your submitted events' : 'All events'}</p>
        </div>
        {(user.role === 'student' || user.role === 'faculty') && (
          <Link to="/events/create" className="btn-primary flex items-center gap-1.5 text-[13px]">
            <HiOutlinePlusCircle className="w-4 h-4" />
            New Event
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <HiOutlineSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input type="text" className="input-field pl-8" placeholder="Search events..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {['all', 'draft', 'pending', 'approved', 'rejected'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={filter === f ? 'pill-active' : 'pill-inactive'}>
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
          {user.role === 'admin' && (
            <button onClick={() => setShowMine(!showMine)} className={showMine ? 'pill-active' : 'pill-inactive'}>
              {showMine ? 'Mine' : 'All Users'}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center"><p className="text-[13px] text-gray-600">No events found.</p></div>
      ) : (
        <div className="card divide-y divide-gray-800/50">
          {filtered.map((ev) => (
            <Link key={ev.id} to={`/events/${ev.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-800/20 transition-colors">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <p className="text-[13px] font-medium text-gray-200 truncate">{ev.title}</p>
                  <StatusBadge status={ev.status} />
                </div>
                <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">{ev.description}</p>
                <div className="flex items-center gap-3 mt-1 text-[11px] text-gray-600">
                  <span>{formatDateTime(ev.start_dt)}</span>
                  <span className="text-gray-700">·</span>
                  <span>{ev.organiser_name}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
