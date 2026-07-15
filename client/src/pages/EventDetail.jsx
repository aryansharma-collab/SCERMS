import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { formatDateTime } from '../utils/formatters';
import toast, { Toaster } from 'react-hot-toast';
import { HiArrowLeft } from 'react-icons/hi';

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, type: null });
  const [comment, setComment] = useState('');
  const [processing, setProcessing] = useState(false);

  const load = () => {
    api.get(`/events/${id}`).then((r) => setEvent(r.data.data)).catch(() => navigate('/events')).finally(() => setLoading(false));
  };
  useEffect(load, [id]);

  const doSubmit = async () => { setProcessing(true); try { await api.post(`/events/${id}/submit`); toast.success('Submitted!'); load(); } catch (e) { toast.error(e.response?.data?.message || 'Failed'); } finally { setProcessing(false); } };
  const doAction = async () => { setProcessing(true); try { await api.post(`/events/${id}/${modal.type}`, { comment }); toast.success(`Event ${modal.type}d`); setModal({ open: false, type: null }); setComment(''); load(); } catch (e) { toast.error(e.response?.data?.message || 'Failed'); } finally { setProcessing(false); } };
  const doDelete = async () => { if (!confirm('Delete this draft?')) return; try { await api.delete(`/events/${id}`); toast.success('Deleted'); navigate('/events'); } catch (e) { toast.error(e.response?.data?.message || 'Failed'); } };

  if (loading) return <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" /></div>;
  if (!event) return null;

  const isOwner = event.organiser_id === user.id;
  const isAdmin = user.role === 'admin';

  return (
    <div className="max-w-3xl space-y-5">
      <Toaster position="top-right" />
      <button onClick={() => navigate('/events')} className="btn-ghost flex items-center gap-1.5"><HiArrowLeft className="w-3.5 h-3.5" />Events</button>

      <div className="card p-5 space-y-5">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2.5 mb-1"><h1 className="text-lg font-semibold text-white">{event.title}</h1><StatusBadge status={event.status} /></div>
          <p className="text-[12px] text-gray-500">Organised by {event.organiser_name}</p>
        </div>

        {event.description && <p className="text-[13px] text-gray-400 leading-relaxed">{event.description}</p>}

        {/* Dates */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#0d1117] rounded-md p-3"><p className="section-label mb-1">Start</p><p className="text-[13px] text-gray-200">{formatDateTime(event.start_dt)}</p></div>
          <div className="bg-[#0d1117] rounded-md p-3"><p className="section-label mb-1">End</p><p className="text-[13px] text-gray-200">{formatDateTime(event.end_dt)}</p></div>
        </div>

        {/* Admin comment */}
        {event.admin_comment && (
          <div className="bg-amber-950/20 border border-amber-900/30 rounded-md p-3">
            <p className="section-label mb-1 text-amber-400">Admin Comment</p>
            <p className="text-[13px] text-gray-300">{event.admin_comment}</p>
          </div>
        )}

        {/* Bookings */}
        {event.bookings?.length > 0 && (
          <div>
            <p className="section-label mb-2">Booked Resources</p>
            <div className="space-y-1.5">
              {event.bookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between bg-[#0d1117] rounded-md px-3 py-2">
                  <div>
                    <p className="text-[13px] font-medium text-gray-200">{b.resource_name}</p>
                    <p className="text-[11px] text-gray-500 capitalize">{b.resource_type}</p>
                  </div>
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                    b.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-400' :
                    b.status === 'held' ? 'bg-amber-500/10 text-amber-400' :
                    b.status === 'cancelled' ? 'bg-red-500/10 text-red-400' :
                    'bg-gray-800 text-gray-500'
                  }`}>{b.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2 border-t border-gray-800">
          {isOwner && event.status === 'draft' && (
            <>
              <button onClick={doSubmit} disabled={processing} className="btn-primary text-[13px]">Submit for Approval</button>
              <button onClick={doDelete} className="btn-danger text-[13px]">Delete</button>
            </>
          )}
          {isAdmin && event.status === 'pending' && (
            <>
              <button onClick={() => setModal({ open: true, type: 'approve' })} className="btn-success text-[13px]">Approve</button>
              <button onClick={() => setModal({ open: true, type: 'reject' })} className="btn-danger text-[13px]">Reject</button>
            </>
          )}
        </div>
      </div>

      <Modal isOpen={modal.open} onClose={() => { setModal({ open: false, type: null }); setComment(''); }}
        title={modal.type === 'approve' ? 'Approve Event' : 'Reject Event'}>
        <div className="space-y-4">
          <p className="text-[13px] text-gray-400">
            {modal.type === 'approve' ? 'Confirm all resource bookings?' : 'Cancel all held bookings?'}
          </p>
          <div><label className="label-text">Comment (optional)</label><textarea className="input-field" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} /></div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setModal({ open: false, type: null })} className="btn-secondary text-[13px]">Cancel</button>
            <button onClick={doAction} disabled={processing} className={modal.type === 'approve' ? 'btn-success text-[13px]' : 'btn-danger text-[13px]'}>
              {processing ? '...' : modal.type === 'approve' ? 'Approve' : 'Reject'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
