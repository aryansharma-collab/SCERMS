import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { format, addDays } from 'date-fns';
import { HiArrowLeft, HiChevronLeft, HiChevronRight } from 'react-icons/hi';

export default function ResourceAvailability() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resource, setResource] = useState(null);
  const [slots, setSlots] = useState([]);
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/resources/${id}/availability`, { params: { date } })
      .then((r) => { setResource(r.data.data.resource); setSlots(r.data.data.slots); })
      .catch(() => navigate('/resources'))
      .finally(() => setLoading(false));
  }, [id, date]);

  const shift = (d) => setDate(format(addDays(new Date(date), d), 'yyyy-MM-dd'));

  return (
    <div className="max-w-3xl space-y-5">
      <button onClick={() => navigate('/resources')} className="btn-ghost flex items-center gap-1.5"><HiArrowLeft className="w-3.5 h-3.5" />Resources</button>

      {resource && (
        <div className="card p-5">
          <h1 className="text-lg font-semibold text-white">{resource.name}</h1>
          <p className="text-[12px] text-gray-500 capitalize mt-0.5">{resource.type}{resource.capacity > 0 ? ` · ${resource.capacity} seats` : ''}</p>
        </div>
      )}

      <div className="card p-5">
        <div className="flex items-center justify-between mb-5">
          <p className="section-label">Availability</p>
          <div className="flex items-center gap-1.5">
            <button onClick={() => shift(-1)} className="p-1 rounded hover:bg-gray-800 text-gray-500"><HiChevronLeft className="w-4 h-4" /></button>
            <input type="date" className="input-field w-auto text-[12px] py-1" value={date} onChange={(e) => setDate(e.target.value)} />
            <button onClick={() => shift(1)} className="p-1 rounded hover:bg-gray-800 text-gray-500"><HiChevronRight className="w-4 h-4" /></button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-8"><div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" /></div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-7 gap-1.5">
            {slots.map((s) => (
              <div key={s.hour} className={`py-2.5 px-2 rounded-md border text-center text-[12px] ${
                s.available
                  ? 'border-emerald-900/40 bg-emerald-500/[0.04] text-emerald-400'
                  : 'border-red-900/40 bg-red-500/[0.04] text-red-400'
              }`}>
                <p className="font-medium">{String(s.hour).padStart(2, '0')}:00</p>
                <p className="text-[10px] mt-0.5 opacity-70">{s.available ? 'Free' : 'Booked'}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-4 mt-4 text-[11px] text-gray-600">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/10 border border-emerald-900/40" />Available</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-500/10 border border-red-900/40" />Booked</span>
        </div>
      </div>
    </div>
  );
}
