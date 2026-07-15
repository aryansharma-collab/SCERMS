import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { formatDateTime } from '../utils/formatters';
import toast, { Toaster } from 'react-hot-toast';

export default function AdminApprovals() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, event: null, type: null });
  const [comment, setComment] = useState('');
  const [processing, setProcessing] = useState(false);

  const fetch = () => { api.get('/events', { params: { status: 'pending' } }).then((r) => setEvents(r.data.data)).catch(console.error).finally(() => setLoading(false)); };
  useEffect(fetch, []);

  const act = async () => {
    setProcessing(true);
    try { await api.post(`/events/${modal.event.id}/${modal.type}`, { comment }); toast.success(`Event ${modal.type}d`); setModal({ open: false, event: null, type: null }); setComment(''); fetch(); }
    catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
    finally { setProcessing(false); }
  };

  return (
    <div className="space-y-5">
      <Toaster position="top-right" />
      <div>
        <h1 className="page-header">Pending Approvals</h1>
        <p className="page-subtitle">Review and manage event submissions.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" /></div>
      ) : events.length === 0 ? (
        <div className="card p-12 text-center"><p className="text-[13px] text-gray-500">No pending approvals. You're all caught up.</p></div>
      ) : (
        <div className="card overflow-hidden">
          <table className="data-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Organiser</th>
                <th>Date</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td>
                    <Link to={`/events/${ev.id}`} className="text-gray-200 hover:text-white font-medium">{ev.title}</Link>
                    {ev.description && <p className="text-[11px] text-gray-600 line-clamp-1 mt-0.5">{ev.description}</p>}
                  </td>
                  <td className="text-gray-400">{ev.organiser_name}</td>
                  <td className="text-gray-400 whitespace-nowrap">{formatDateTime(ev.start_dt)}</td>
                  <td><StatusBadge status={ev.status} /></td>
                  <td>
                    <div className="flex gap-1.5 justify-end">
                      <button onClick={() => setModal({ open: true, event: ev, type: 'approve' })} className="btn-success text-[12px] px-2.5 py-1">Approve</button>
                      <button onClick={() => setModal({ open: true, event: ev, type: 'reject' })} className="btn-danger text-[12px] px-2.5 py-1">Reject</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modal.open} onClose={() => { setModal({ open: false, event: null, type: null }); setComment(''); }}
        title={modal.type === 'approve' ? 'Approve Event' : 'Reject Event'}>
        <div className="space-y-4">
          <p className="text-[13px] text-gray-400">{modal.type === 'approve' ? 'Confirm all resource bookings?' : 'Cancel all held bookings?'}</p>
          <p className="text-[13px] text-white font-medium">{modal.event?.title}</p>
          <div><label className="label-text">Comment (optional)</label><textarea className="input-field" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} /></div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setModal({ open: false, event: null, type: null })} className="btn-secondary text-[13px]">Cancel</button>
            <button onClick={act} disabled={processing} className={modal.type === 'approve' ? 'btn-success text-[13px]' : 'btn-danger text-[13px]'}>{processing ? '...' : modal.type === 'approve' ? 'Approve' : 'Reject'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
