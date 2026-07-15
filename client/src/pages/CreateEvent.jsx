import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast, { Toaster } from 'react-hot-toast';
import { RESOURCE_TYPES } from '../utils/constants';

export default function CreateEvent() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', start_dt: '', end_dt: '' });
  const [available, setAvailable] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    api.get('/resources', { params: { is_active: true } }).then((r) => setAvailable(r.data.data)).catch(console.error);
  }, []);

  const toggle = (id) => setSelected((p) => p.find((r) => r.resource_id === id) ? p.filter((r) => r.resource_id !== id) : [...p, { resource_id: id }]);

  const submit = async (draft = true) => {
    if (!form.title || !form.start_dt || !form.end_dt) return toast.error('Fill all required fields');
    if (new Date(form.end_dt) <= new Date(form.start_dt)) return toast.error('End must be after start');
    setLoading(true);
    try {
      const { data } = await api.post('/events', { ...form, resources: selected });
      if (!draft) await api.post(`/events/${data.data.id}/submit`);
      toast.success(draft ? 'Saved as draft' : 'Submitted for approval');
      navigate(`/events/${data.data.id}`);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  const typeLabel = (t) => RESOURCE_TYPES.find((rt) => rt.value === t)?.label || t;

  const steps = ['Details', 'Resources', 'Review'];

  return (
    <div className="max-w-2xl space-y-5">
      <Toaster position="top-right" />
      <div>
        <h1 className="page-header">Create Event</h1>
        <p className="page-subtitle">Fill in the details and optionally select resources.</p>
      </div>

      {/* Step bar */}
      <div className="flex items-center gap-1">
        {steps.map((s, i) => (
          <button key={s} onClick={() => setStep(i + 1)} className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold
              ${step === i + 1 ? 'bg-indigo-600 text-white' : step > i + 1 ? 'bg-emerald-600/20 text-emerald-400' : 'bg-gray-800 text-gray-500'}`}>
              {step > i + 1 ? '✓' : i + 1}
            </span>
            <span className={`text-[13px] font-medium mr-4 ${step === i + 1 ? 'text-white' : 'text-gray-500'}`}>{s}</span>
          </button>
        ))}
      </div>

      <div className="card p-5">
        {step === 1 && (
          <div className="space-y-4">
            <div><label className="label-text">Title *</label><input className="input-field" placeholder="e.g. Annual Tech Fest" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><label className="label-text">Description</label><textarea className="input-field min-h-[100px] resize-y" placeholder="Describe your event..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label-text">Start *</label><input type="datetime-local" className="input-field" value={form.start_dt} onChange={(e) => setForm({ ...form, start_dt: e.target.value })} /></div>
              <div><label className="label-text">End *</label><input type="datetime-local" className="input-field" value={form.end_dt} onChange={(e) => setForm({ ...form, end_dt: e.target.value })} /></div>
            </div>
            <div className="flex justify-end pt-2"><button onClick={() => setStep(2)} className="btn-primary">Continue</button></div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <p className="text-[13px] text-gray-500">Select resources needed for your event (optional).</p>
            <div className="grid grid-cols-2 gap-2">
              {available.map((r) => {
                const sel = selected.find((s) => s.resource_id === r.id);
                return (
                  <button key={r.id} onClick={() => toggle(r.id)}
                    className={`p-3 rounded-md border text-left transition-colors text-[13px]
                    ${sel ? 'border-indigo-500/40 bg-indigo-600/5 text-indigo-300' : 'border-gray-800 hover:border-gray-700 text-gray-300'}`}>
                    <p className="font-medium">{r.name}</p>
                    <p className="text-[11px] text-gray-500 capitalize mt-0.5">{r.type}{r.capacity > 0 ? ` · ${r.capacity} seats` : ''}</p>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-between pt-2">
              <button onClick={() => setStep(1)} className="btn-secondary">Back</button>
              <button onClick={() => setStep(3)} className="btn-primary">Continue</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="section-label">Review</p>
            <div className="bg-[#0d1117] rounded-md p-4 space-y-2 text-[13px]">
              <div className="flex justify-between"><span className="text-gray-500">Title</span><span className="text-white font-medium">{form.title || '—'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Start</span><span className="text-gray-300">{form.start_dt || '—'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">End</span><span className="text-gray-300">{form.end_dt || '—'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Resources</span><span className="text-gray-300">{selected.length || 'None'}</span></div>
              {form.description && <div className="pt-2 border-t border-gray-800"><p className="text-gray-400">{form.description}</p></div>}
            </div>
            {selected.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selected.map((s) => { const r = available.find((a) => a.id === s.resource_id); return r ? (
                  <span key={r.id} className="text-[11px] px-2 py-1 rounded bg-gray-800 text-gray-400 border border-gray-700">{r.name}</span>
                ) : null; })}
              </div>
            )}
            <div className="flex justify-between pt-2">
              <button onClick={() => setStep(2)} className="btn-secondary">Back</button>
              <div className="flex gap-2">
                <button onClick={() => submit(true)} disabled={loading} className="btn-secondary">{loading ? '...' : 'Save Draft'}</button>
                <button onClick={() => submit(false)} disabled={loading} className="btn-primary">{loading ? '...' : 'Submit'}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
