import React, { useEffect, useState, useCallback } from 'react';
import { Loader2, Check, Truck, X } from 'lucide-react';
import api from '../../../../shared/api/axiosInstance';
import toast from 'react-hot-toast';
import { useAdminAutoRefresh, ADMIN_TOPICS } from '../../utils/adminLiveRefresh';

const STATUS_COLORS = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-blue-100 text-blue-700',
  delivered: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

const RewardClaims = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [audience, setAudience] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (audience) params.audience = audience;
      if (status) params.status = status;
      const res = await api.get('/admin/rewards/claims', { params });
      const list = res.data?.results || [];
      setRows(Array.isArray(list) ? list : []);
    } catch (e) {
      toast.error('Failed to load claims');
    } finally {
      setLoading(false);
    }
  }, [audience, status]);

  useEffect(() => { load(); }, [load]);

  // Refresh the list quietly when a new claim comes in (or on the usual tick),
  // so a claim that just arrived shows without a manual reload.
  useAdminAutoRefresh(load, { topics: [ADMIN_TOPICS.rewards] });

  const act = async (row, newStatus) => {
    let adminNote = '';
    if (newStatus === 'rejected') {
      adminNote = window.prompt('Reason for rejection (optional):') || '';
    }
    try {
      setBusy(row.id);
      await api.patch(`/admin/rewards/claims/${row.id}`, { status: newStatus, adminNote });
      toast.success(`Claim ${newStatus}`);
      load();
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to update');
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-1.5 h-8 bg-[#F4B400] rounded-full" />
          <div>
            <h1 className="text-2xl font-bold text-[#151515]">Reward Claims</h1>
            <p className="text-sm text-gray-500 mt-1">Approve gifts and coupons claimed by riders and drivers. Coupons credit the wallet on first approval.</p>
          </div>
        </div>

        <div className="flex gap-3 flex-wrap">
          <select value={audience} onChange={(e) => setAudience(e.target.value)} className="border border-[#E5E7EB] rounded-lg py-2 px-3 text-sm bg-white">
            <option value="">All audiences</option>
            <option value="user">Rider</option>
            <option value="driver">Driver</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="border border-[#E5E7EB] rounded-lg py-2 px-3 text-sm bg-white">
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="delivered">Delivered</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] overflow-x-auto">
          {loading ? (
            <div className="p-16 flex justify-center"><Loader2 className="w-8 h-8 text-[#F4B400] animate-spin" /></div>
          ) : rows.length === 0 ? (
            <div className="p-16 text-center text-gray-400 font-semibold">No claims found.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-[#F5F6F8] text-gray-500 text-xs uppercase">
                <tr>
                  <th className="text-left p-4">Owner</th>
                  <th className="text-left p-4">Reward</th>
                  <th className="text-left p-4">Type</th>
                  <th className="text-left p-4">Address / Size</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-right p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-gray-100 align-top">
                    <td className="p-4">
                      <div className="font-semibold text-[#151515]">{r.ownerName || '—'}</div>
                      <div className="text-xs text-gray-500">{r.ownerPhone} · {r.audience}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold">{r.rewardTitle}</div>
                      {r.rewardType === 'coupon' && <div className="text-xs text-gray-500">₹{r.walletAmount}</div>}
                    </td>
                    <td className="p-4 capitalize">{r.rewardType}</td>
                    <td className="p-4 text-xs text-gray-600 max-w-[200px]">
                      {r.address || '—'}{r.size ? ` · ${r.size}` : ''}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_COLORS[r.status] || 'bg-gray-100 text-gray-600'}`}>{r.status}</span>
                      {r.adminNote && <div className="text-xs text-gray-400 mt-1">{r.adminNote}</div>}
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        {(r.status === 'pending') && (
                          <button disabled={busy === r.id} onClick={() => act(r, 'approved')} title="Approve"
                            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 disabled:opacity-50"><Check size={16} /></button>
                        )}
                        {(r.status === 'pending' || r.status === 'approved') && (
                          <button disabled={busy === r.id} onClick={() => act(r, 'delivered')} title="Mark delivered"
                            className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 disabled:opacity-50"><Truck size={16} /></button>
                        )}
                        {(r.status === 'pending') && (
                          <button disabled={busy === r.id} onClick={() => act(r, 'rejected')} title="Reject"
                            className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 disabled:opacity-50"><X size={16} /></button>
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
  );
};

export default RewardClaims;
