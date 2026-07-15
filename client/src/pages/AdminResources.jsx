import { useState, useEffect } from 'react';
import api from '../api/axios';
import Modal from '../components/Modal';
import { RESOURCE_TYPES } from '../utils/constants';
import toast, { Toaster } from 'react-hot-toast';
import { HiOutlinePlusCircle, HiOutlinePencil } from 'react-icons/hi';

export default function AdminResources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, resource: null });
  const [form, setForm] = useState({ name: '', type: 'hall', capacity: 0 });

  const load = () => { api.get('/resources').then((r) => setResources(r.data.data)).catch(console.error).finally(() => setLoading(false)); };
  useEffect(load, []);

  const openNew = () => { setForm({ name: '', type: 'hall', capacity: 0 }); setModal({ open: true, resource: null }); };
  const openEdit = (r) => { setForm({ name: r.name, type: r.type, capacity: r.capacity }); setModal({ open: true, resource: r }); };

  const save = async () => {
    try {
      if (modal.resource) await api.put(`/resources/${modal.resource.id}`, form);
      else await api.post('/resources', form);
      toast.success(modal.resource ? 'Updated' : 'Created');
      setModal({ open: false, resource: null }); load();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const toggle = async (id) => { try { await api.patch(`/resources/${id}/toggle`); load(); } catch (e) { toast.error('Failed'); } };

  return (
    <div className="space-y-5">
      <Toaster position="top-right" />
      <div className="flex items-center justify-between">
        <div><h1 className="page-header">Manage Resources</h1><p className="page-subtitle">Add, edit, and manage campus resources.</p></div>
        <button onClick={openNew} className="btn-primary flex items-center gap-1.5 text-[13px]"><HiOutlinePlusCircle className="w-4 h-4" />Add Resource</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" /></div>
      ) : (
        <div className="card overflow-hidden">
          <table className="data-table">
            <thead><tr><th>Name</th><th>Type</th><th>Capacity</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {resources.map((r) => (
                <tr key={r.id}>
                  <td className="font-medium text-gray-200">{r.name}</td>
                  <td className="capitalize text-gray-400">{r.type}</td>
                  <td className="text-gray-400 tabular-nums">{r.capacity || '—'}</td>
                  <td>
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${r.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                      {r.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-1.5 justify-end">
                      <button onClick={() => openEdit(r)} className="btn-ghost p-1.5"><HiOutlinePencil className="w-3.5 h-3.5" /></button>
                      <button onClick={() => toggle(r.id)} className={`text-[12px] font-medium px-2 py-1 rounded-md transition-colors ${r.is_active ? 'text-red-400 hover:bg-red-500/10' : 'text-emerald-400 hover:bg-emerald-500/10'}`}>
                        {r.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modal.open} onClose={() => setModal({ open: false, resource: null })} title={modal.resource ? 'Edit Resource' : 'New Resource'}>
        <div className="space-y-4">
          <div><label className="label-text">Name</label><input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="label-text">Type</label><select className="input-field" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{RESOURCE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
          <div><label className="label-text">Capacity</label><input type="number" className="input-field" min="0" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: parseInt(e.target.value) || 0 })} /></div>
          <div className="flex gap-2 justify-end"><button onClick={() => setModal({ open: false, resource: null })} className="btn-secondary text-[13px]">Cancel</button><button onClick={save} className="btn-primary text-[13px]">{modal.resource ? 'Save' : 'Create'}</button></div>
        </div>
      </Modal>
    </div>
  );
}
