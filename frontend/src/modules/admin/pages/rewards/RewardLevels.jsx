import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Loader2, Pencil, Trash2, X, Save } from 'lucide-react';
import api from '../../../../shared/api/axiosInstance';
import toast from 'react-hot-toast';

const EMPTY = {
  title: '', description: '', rideCount: 1, image: '', rewardType: 'gift',
  walletAmount: 0, audience: 'user', active: true, sortOrder: 0, expiresAt: '',
};

const RewardLevels = () => {
  const [audience, setAudience] = useState('user');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // {mode:'create'|'edit', data}
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/rewards/levels', { params: { audience } });
      const list = res.data?.results || res.data || [];
      setRows(Array.isArray(list) ? list : []);
    } catch (e) {
      toast.error('Failed to load rewards');
    } finally {
      setLoading(false);
    }
  }, [audience]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => setModal({ mode: 'create', data: { ...EMPTY, audience } });
  const openEdit = (row) => setModal({
    mode: 'edit',
    data: { ...EMPTY, ...row, expiresAt: row.expiresAt ? String(row.expiresAt).slice(0, 10) : '' },
  });

  const uploadImage = async (file, setData) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await api.post('/admin/rewards/upload-image', { image: reader.result });
        const url = res.data?.url || '';
        setData((d) => ({ ...d, image: url }));
        toast.success('Image uploaded');
      } catch (e) {
        toast.error('Upload failed');
      }
    };
    reader.readAsDataURL(file);
  };

  const submit = async () => {
    const d = modal.data;
    if (!d.title.trim()) return toast.error('Title is required');
    if (!d.rideCount || Number(d.rideCount) < 1) return toast.error('Rides needed must be at least 1');
    const payload = {
      title: d.title.trim(),
      description: d.description,
      rideCount: Number(d.rideCount),
      image: d.image,
      rewardType: d.rewardType,
      walletAmount: d.rewardType === 'coupon' ? Number(d.walletAmount) || 0 : 0,
      audience: d.audience,
      active: d.active,
      sortOrder: Number(d.sortOrder) || 0,
      expiresAt: d.expiresAt ? new Date(d.expiresAt).toISOString() : null,
    };
    try {
      setSaving(true);
      if (modal.mode === 'create') {
        await api.post('/admin/rewards/levels', payload);
      } else {
        await api.patch(`/admin/rewards/levels/${d.id}`, payload);
      }
      toast.success('Saved');
      setModal(null);
      load();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row) => {
    if (!window.confirm(`Delete reward "${row.title}"?`)) return;
    try {
      await api.delete(`/admin/rewards/levels/${row.id}`);
      toast.success('Deleted');
      load();
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-[#F4B400] rounded-full" />
            <div>
              <h1 className="text-2xl font-bold text-[#151515]">Reward Levels</h1>
              <p className="text-sm text-gray-500 mt-1">Milestones on the rewards ladder, for riders and drivers.</p>
            </div>
          </div>
          <button onClick={openCreate} className="bg-[#F4B400] text-[#151515] px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-[#E0A800] transition-all">
            <Plus size={16} /> Add Reward
          </button>
        </div>

        <div className="flex gap-2">
          {['user', 'driver'].map((a) => (
            <button key={a} onClick={() => setAudience(a)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize ${audience === a ? 'bg-[#151515] text-white' : 'bg-white text-gray-600 border border-[#E5E7EB]'}`}>
              {a}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] overflow-hidden">
          {loading ? (
            <div className="p-16 flex justify-center"><Loader2 className="w-8 h-8 text-[#F4B400] animate-spin" /></div>
          ) : rows.length === 0 ? (
            <div className="p-16 text-center text-gray-400 font-semibold">No rewards yet for {audience}.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-[#F5F6F8] text-gray-500 text-xs uppercase">
                <tr>
                  <th className="text-left p-4">Title</th>
                  <th className="text-left p-4">Rides</th>
                  <th className="text-left p-4">Type</th>
                  <th className="text-left p-4">Wallet</th>
                  <th className="text-left p-4">Active</th>
                  <th className="text-right p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-gray-100">
                    <td className="p-4 font-semibold text-[#151515]">{r.title}</td>
                    <td className="p-4">{r.rideCount}</td>
                    <td className="p-4 capitalize">{r.rewardType}</td>
                    <td className="p-4">{r.rewardType === 'coupon' ? `₹${r.walletAmount}` : '—'}</td>
                    <td className="p-4">{r.active ? <span className="text-green-600 font-semibold">Yes</span> : <span className="text-gray-400">No</span>}</td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEdit(r)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"><Pencil size={16} /></button>
                        <button onClick={() => remove(r)} className="p-2 rounded-lg hover:bg-red-50 text-red-500"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setModal(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100 sticky top-0 bg-white">
              <h3 className="text-lg font-bold">{modal.mode === 'create' ? 'Add Reward' : 'Edit Reward'}</h3>
              <button onClick={() => setModal(null)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              {[
                { k: 'title', label: 'Title' },
                { k: 'description', label: 'Description' },
              ].map((f) => (
                <div key={f.k}>
                  <label className="text-sm font-semibold block mb-1">{f.label}</label>
                  <input value={modal.data[f.k]} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, [f.k]: e.target.value } }))}
                    className="w-full border border-[#E5E7EB] rounded-lg py-2.5 px-3 text-sm focus:border-[#F4B400] outline-none" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold block mb-1">Rides needed</label>
                  <input type="number" value={modal.data.rideCount} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, rideCount: e.target.value } }))}
                    className="w-full border border-[#E5E7EB] rounded-lg py-2.5 px-3 text-sm focus:border-[#F4B400] outline-none" />
                </div>
                <div>
                  <label className="text-sm font-semibold block mb-1">Audience</label>
                  <select value={modal.data.audience} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, audience: e.target.value } }))}
                    className="w-full border border-[#E5E7EB] rounded-lg py-2.5 px-3 text-sm focus:border-[#F4B400] outline-none">
                    <option value="user">Rider</option>
                    <option value="driver">Driver</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold block mb-1">Reward type</label>
                    <select value={modal.data.rewardType} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, rewardType: e.target.value } }))}
                      className="w-full border border-[#E5E7EB] rounded-lg py-2.5 px-3 text-sm focus:border-[#F4B400] outline-none">
                      <option value="gift">Gift</option>
                      <option value="coupon">Coupon (wallet)</option>
                    </select>
                  </div>
                  {modal.data.rewardType === 'coupon' && (
                    <div>
                      <label className="text-sm font-semibold block mb-1">Wallet amount (₹)</label>
                      <input type="number" value={modal.data.walletAmount} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, walletAmount: e.target.value } }))}
                        className="w-full border border-[#E5E7EB] rounded-lg py-2.5 px-3 text-sm focus:border-[#F4B400] outline-none" />
                    </div>
                  )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold block mb-1">Sort order</label>
                  <input type="number" value={modal.data.sortOrder} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, sortOrder: e.target.value } }))}
                    className="w-full border border-[#E5E7EB] rounded-lg py-2.5 px-3 text-sm focus:border-[#F4B400] outline-none" />
                </div>
                <div>
                  <label className="text-sm font-semibold block mb-1">Expires at (optional)</label>
                  <input type="date" value={modal.data.expiresAt} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, expiresAt: e.target.value } }))}
                    className="w-full border border-[#E5E7EB] rounded-lg py-2.5 px-3 text-sm focus:border-[#F4B400] outline-none" />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold block mb-1">Image</label>
                <div className="flex items-center gap-3">
                  {modal.data.image ? <span className="text-xs text-gray-500 truncate max-w-[200px]">{modal.data.image}</span> : <span className="text-xs text-gray-400">No image</span>}
                  <input type="file" accept="image/*" onChange={(e) => e.target.files[0] && uploadImage(e.target.files[0], (fn) => setModal((m) => ({ ...m, data: fn(m.data) })))}
                    className="text-xs" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={modal.data.active} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, active: e.target.checked } }))} />
                Active
              </label>
            </div>
            <div className="p-5 border-t border-gray-100 flex justify-end sticky bottom-0 bg-white">
              <button onClick={submit} disabled={saving}
                className="bg-[#F4B400] text-[#151515] px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-[#E0A800] disabled:opacity-50">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RewardLevels;
