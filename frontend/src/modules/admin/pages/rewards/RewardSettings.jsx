import React, { useEffect, useState } from 'react';
import { Save, Loader2, Percent, Gift } from 'lucide-react';
import api from '../../../../shared/api/axiosInstance';
import toast from 'react-hot-toast';

const Toggle = ({ value, onChange }) => (
  <button
    type="button"
    onClick={onChange}
    className={`w-14 h-7 rounded-full relative transition-colors duration-300 shrink-0 ${value ? 'bg-[#F4B400]' : 'bg-gray-300'}`}
  >
    <div className={`w-5 h-5 bg-white rounded-full absolute top-1 shadow-sm transition-all duration-300 ${value ? 'left-8' : 'left-1'}`} />
  </button>
);

const Field = ({ label, prefix, suffix, ...props }) => (
  <div className="space-y-2">
    <label className="text-sm font-semibold text-[#151515] block">{label}</label>
    <div className="flex items-stretch">
      {prefix && <div className="w-12 bg-[#F5F6F8] border border-[#E5E7EB] border-r-0 rounded-l-lg flex items-center justify-center text-gray-500 font-bold">{prefix}</div>}
      <input
        {...props}
        className={`flex-1 bg-white border border-[#E5E7EB] ${prefix ? 'rounded-r-lg' : 'rounded-lg'} py-3 px-4 text-sm text-[#151515] font-medium focus:border-[#F4B400] focus:ring-1 focus:ring-[#F4B400] transition-all outline-none`}
      />
      {suffix && <div className="px-3 flex items-center text-gray-500 font-bold">{suffix}</div>}
    </div>
  </div>
);

const RewardSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [s, setS] = useState({
    rewardsEnabled: true,
    cashbackEnabled: false,
    cashbackPercent: 0,
    maxCashbackPerRide: 0,
    minFareForCashback: 0,
  });

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/rewards/settings');
      const d = res.data || {};
      setS({
        rewardsEnabled: d.rewardsEnabled !== false,
        cashbackEnabled: d.cashbackEnabled === true,
        cashbackPercent: Number(d.cashbackPercent || 0),
        maxCashbackPerRide: Number(d.maxCashbackPerRide || 0),
        minFareForCashback: Number(d.minFareForCashback || 0),
      });
    } catch (e) {
      toast.error('Failed to load reward settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      setSaving(true);
      await api.patch('/admin/rewards/settings', {
        rewardsEnabled: s.rewardsEnabled,
        cashbackEnabled: s.cashbackEnabled,
        cashbackPercent: Number(s.cashbackPercent) || 0,
        maxCashbackPerRide: Number(s.maxCashbackPerRide) || 0,
        minFareForCashback: Number(s.minFareForCashback) || 0,
      });
      toast.success('Reward settings saved');
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F5F6F8]"><Loader2 className="w-10 h-10 text-[#F4B400] animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-[#F5F6F8] p-4 sm:p-6 lg:p-8 pb-32">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-1.5 h-8 bg-[#F4B400] rounded-full" />
          <div>
            <h1 className="text-2xl font-bold text-[#151515]">Reward Settings</h1>
            <p className="text-sm text-gray-500 mt-1">Global switches for the rewards ladder and per-ride cashback.</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Gift className="text-[#F4B400]" />
            <div>
              <h3 className="text-lg font-bold text-[#151515]">Rewards ladder</h3>
              <p className="text-sm text-gray-500">Show the milestone rewards screen in both apps.</p>
            </div>
          </div>
          <Toggle value={s.rewardsEnabled} onChange={() => setS(p => ({ ...p, rewardsEnabled: !p.rewardsEnabled }))} />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-[#E5E7EB] p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Percent className="text-[#F4B400]" />
              <div>
                <h3 className="text-lg font-bold text-[#151515]">Rider cashback</h3>
                <p className="text-sm text-gray-500">A percent of each completed ride fare, credited to the rider wallet.</p>
              </div>
            </div>
            <Toggle value={s.cashbackEnabled} onChange={() => setS(p => ({ ...p, cashbackEnabled: !p.cashbackEnabled }))} />
          </div>

          {s.cashbackEnabled && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-gray-100">
              <Field label="Cashback percent" suffix="%" type="number" value={s.cashbackPercent}
                onChange={(e) => setS(p => ({ ...p, cashbackPercent: e.target.value }))} />
              <Field label="Max per ride (0 = no cap)" prefix="₹" type="number" value={s.maxCashbackPerRide}
                onChange={(e) => setS(p => ({ ...p, maxCashbackPerRide: e.target.value }))} />
              <Field label="Min fare for cashback" prefix="₹" type="number" value={s.minFareForCashback}
                onChange={(e) => setS(p => ({ ...p, minFareForCashback: e.target.value }))} />
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button onClick={save} disabled={saving}
            className="bg-[#F4B400] text-[#151515] px-8 py-3 rounded-xl text-sm font-bold shadow-md flex items-center gap-2 hover:bg-[#E0A800] active:scale-95 transition-all disabled:opacity-50">
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RewardSettings;
