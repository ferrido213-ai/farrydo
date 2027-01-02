import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Loader2, Pencil, Trash2, X, Save, Users, Check } from 'lucide-react';
import api from '../../../../shared/api/axiosInstance';
import toast from 'react-hot-toast';

const EMPTY = {
  title: '', description: '', terms: '', bannerImage: '',
  startDate: '', endDate: '', requiredDays: 1, minActiveMinutes: 480, minTrips: 1,
  rewardLabel: '', rewardAmount: 0, autoPay: true, active: true,
};

const DriverChallenges = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(null); // {challenge, rows, loading}

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/driver-challenges');
      const list = res.data?.results || [];
      setRows(Array.isArray(list) ? list : []);
    } catch (e) {
      toast.error('Failed to load challenges');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => setModal({ mode: 'create', data: { ...EMPTY } });
  const openEdit = (row) => setModal({
    mode: 'edit',
    data: { ...EMPTY, ...row, terms: (row.terms || []).join('\n') },
  });

  const uploadBanner = async (file) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await api.post('/admin/driver-challenges/upload-banner', { image: reader.result });
        const url = res.data?.url || '';
        setModal((m) => ({ ...m, data: { ...m.data, bannerImage: url } }));
        toast.success('Banner uploaded');
      } catch (e) {
        toast.error('Upload failed');
      }
    };
    reader.readAsDataURL(file);
  };

  const submit = async () => {
    const d = modal.data;
    if (!d.startDate || !d.endDate) return toast.error('Start and end dates are required');
    if (!d.requiredDays || Number(d.requiredDays) < 1) return toast.error('Required days must be at least 1');
    const payload = {
      title: d.title, description: d.description,
      terms: String(d.terms || '').split('\n').map((t) => t.trim()).filter(Boolean),
      bannerImage: d.bannerImage,
      startDate: d.startDate, endDate: d.endDate,
      requiredDays: Number(d.requiredDays),
      minActiveMinutes: Number(d.minActiveMinutes) || 0,
      minTrips: Number(d.minTrips) || 0,
      rewardLabel: d.rewardLabel, rewardAmount: Number(d.rewardAmount) || 0,
      autoPay: d.autoPay, active: d.active,
    };
    try {
      setSaving(true);
      if (modal.mode === 'create') await api.post('/admin/driver-challenges', payload);
      else await api.patch(`/admin/driver-challenges/${d.id}`, payload);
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
    if (!window.confirm(`Delete challenge "${row.title}"?`)) return;
    try {
      await api.delete(`/admin/driver-challenges/${row.id}`);
      toast.success('Deleted');
      load();
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  const openProgress = async (row) => {
    setProgress({ challenge: row, rows: [], loading: true });
    try {
      const res = await api.get(`/admin/driver-challenges/${row.id}/progress`);
      const list = res.data?.results || [];
      setProgress({ challenge: row, rows: Array.isArray(list) ? list : [], loading: false });
    } catch (e) {
      toast.error('Failed to load progress');
      setProgress(null);
    }
  };

  const actProgress = async (prow, status) => {
    let adminNote = '';
    if (status === 'rejected') adminNote = window.prompt('Reason (optional):') || '';
    try {
      await api.patch(`/admin/driver-challenges/${progress.challenge.id}/progress/${prow.id}`, { status, adminNote });
      toast.success(`Marked ${status}`);
      openProgress(progress.challenge);
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed');
    }
  };

  const Input = ({ label, k, type = 'text', full }) => (
    <div className={full ? 'col-span-2' : ''}>
      <label className="text-sm font-semibold block mb-1">{label}</label>
      <input type={type} value={modal.data[k] ?? ''} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, [k]: e.target.value } }))}
        className="w-full border border-[#E5E7EB] rounded-lg py-2.5 px-3 text-sm focus:border-[#F4B400] outline-none" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F6F8] p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-[#F4B400] rounded-full" />
            <div>
              <h1 className="text-2xl font-bold text-[#151515]">Driver Challenges</h1>
              <p className="text-sm text-gray-500 mt-1">"Be active N days" style challenges. Progress is swept nightly; targeting defaults to all drivers.</p>
            </div>
          </div>
          <button onClick={openCreate} className="bg-[#F4B400] text-[#151515] px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-[#E0A800]">
            <Plus size={16} /> Add Challenge
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] overflow-x-auto">
          {loading ? (
            <div className="p-16 flex justify-center"><Loader2 className="w-8 h-8 text-[#F4B400] animate-spin" /></div>
          ) : rows.length === 0 ? (
            <div className="p-16 text-center text-gray-400 font-semibold">No challenges yet.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-[#F5F6F8] text-gray-500 text-xs uppercase">
                <tr>
                  <th className="text-left p-4">Title</th>
                  <th className="text-left p-4">Window</th>
                  <th className="text-left p-4">Target</th>
                  <th className="text-left p-4">Reward</th>
                  <th className="text-left p-4">Active</th>
                  <th className="text-right p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-gray-100">
                    <td className="p-4 font-semibold text-[#151515]">{r.title}</td>
                    <td className="p-4 text-xs">{r.startDate} → {r.endDate}</td>
                    <td className="p-4 text-xs">{r.requiredDays}d · {r.minActiveMinutes}m · {r.minTrips} trips</td>
                    <td className="p-4">{r.rewardAmount > 0 ? `₹${r.rewardAmount}` : r.rewardLabel || '—'}{r.autoPay ? '' : ' (manual)'}</td>
                    <td className="p-4">{r.active ? <span className="text-green-600 font-semibold">Yes</span> : <span className="text-gray-400">No</span>}</td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openProgress(r)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600" title="Progress"><Users size={16} /></button>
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
          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100 sticky top-0 bg-white">
              <h3 className="text-lg font-bold">{modal.mode === 'create' ? 'Add Challenge' : 'Edit Challenge'}</h3>
              <button onClick={() => setModal(null)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-4">
              <Input label="Title" k="title" full />
              <Input label="Description" k="description" full />
              <Input label="Start date" k="startDate" type="date" />
              <Input label="End date" k="endDate" type="date" />
              <Input label="Required days" k="requiredDays" type="number" />
              <Input label="Min active minutes/day" k="minActiveMinutes" type="number" />
              <Input label="Min trips/day" k="minTrips" type="number" />
              <Input label="Reward label" k="rewardLabel" />
              <Input label="Reward amount (₹, 0 = offline)" k="rewardAmount" type="number" />
              <div className="col-span-2">
                <label className="text-sm font-semibold block mb-1">Terms (one per line)</label>
                <textarea rows={3} value={modal.data.terms} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, terms: e.target.value } }))}
                  className="w-full border border-[#E5E7EB] rounded-lg py-2.5 px-3 text-sm focus:border-[#F4B400] outline-none" />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-semibold block mb-1">Banner image</label>
                <div className="flex items-center gap-3">
                  {modal.data.bannerImage ? <span className="text-xs text-gray-500 truncate max-w-[220px]">{modal.data.bannerImage}</span> : <span className="text-xs text-gray-400">No banner</span>}
                  <input type="file" accept="image/*" onChange={(e) => e.target.files[0] && uploadBanner(e.target.files[0])} className="text-xs" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={modal.data.autoPay} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, autoPay: e.target.checked } }))} />
                Auto-pay on claim
              </label>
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

      {progress && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setProgress(null)}>
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100 sticky top-0 bg-white">
              <h3 className="text-lg font-bold">Progress — {progress.challenge.title}</h3>
              <button onClick={() => setProgress(null)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="p-5">
              {progress.loading ? (
                <div className="p-10 flex justify-center"><Loader2 className="w-7 h-7 text-[#F4B400] animate-spin" /></div>
              ) : progress.rows.length === 0 ? (
                <div className="p-10 text-center text-gray-400 font-semibold">No driver progress yet.</div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-[#F5F6F8] text-gray-500 text-xs uppercase">
                    <tr>
                      <th className="text-left p-3">Driver</th>
                      <th className="text-left p-3">Days</th>
                      <th className="text-left p-3">Status</th>
                      <th className="text-right p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {progress.rows.map((p) => (
                      <tr key={p.id} className="border-t border-gray-100">
                        <td className="p-3">
                          <div className="font-semibold">{p.driverName || '—'}</div>
                          <div className="text-xs text-gray-500">{p.driverPhone}</div>
                        </td>
                        <td className="p-3">{p.qualifiedCount}/{progress.challenge.requiredDays}</td>
                        <td className="p-3 capitalize">{p.status}{p.paidAmount > 0 ? ` (₹${p.paidAmount})` : ''}</td>
                        <td className="p-3">
                          <div className="flex justify-end gap-2">
                            {(p.status === 'claimed' || p.status === 'completed') && (
                              <button onClick={() => actProgress(p, 'paid')} title="Pay"
                                className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100"><Check size={16} /></button>
                            )}
                            {(p.status === 'claimed' || p.status === 'completed') && (
                              <button onClick={() => actProgress(p, 'rejected')} title="Reject"
                                className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100"><X size={16} /></button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DriverChallenges;
