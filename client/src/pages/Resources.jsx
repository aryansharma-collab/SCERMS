import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { RESOURCE_TYPES } from '../utils/constants';

export default function Resources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/resources').then((r) => { setResources(r.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? resources : resources.filter((r) => r.type === filter);
  const typeLabel = (type) => RESOURCE_TYPES.find((t) => t.value === type)?.label || type;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-header">Resources</h1>
        <p className="page-subtitle">Browse available halls, labs, and equipment.</p>
      </div>

      {/* Filters */}
      <div className="flex gap-1.5 flex-wrap">
        {['all', ...RESOURCE_TYPES.map((t) => t.value)].map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={filter === t ? 'pill-active' : 'pill-inactive'}
          >
            {t === 'all' ? 'All' : typeLabel(t)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center"><p className="text-[13px] text-gray-600">No resources found.</p></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((r) => (
            <Link key={r.id} to={`/resources/${r.id}/availability`}>
              <div className="card-interactive p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-[13px] font-medium text-gray-200">{r.name}</h3>
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${r.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                    {r.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-gray-500">
                  <span className="capitalize">{r.type}</span>
                  {r.capacity > 0 && <><span className="text-gray-700">·</span><span>{r.capacity} seats</span></>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
