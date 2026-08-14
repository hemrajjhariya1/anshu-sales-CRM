import React, { useMemo, useState } from 'react';
import Layout from '../components/Layout.jsx';
import CallNoteModal from '../components/CallNoteModal.jsx';
import { useApp } from '../context/AppContext.jsx';
import { telLink, whatsappLink } from '../utils/helpers.js';
import { formatDateDMY, followUpBucket, todayISO } from '../utils/dateUtils.js';

export default function TodaysCalls() {
  const { customers, activities, updateCustomer, showToast } = useApp();
  const [callTarget, setCallTarget] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState(todayISO());

  const todaysCustomers = useMemo(
    () => customers.filter((c) => followUpBucket(c.nextFollowUp) === 'today'),
    [customers]
  );

  const lastNoteFor = (customerId) => {
    const list = activities
      .filter((a) => a.customerId === customerId && a.note)
      .sort((a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')));
    return list[0]?.note || '—';
  };

  const handleReschedule = async () => {
    await updateCustomer(rescheduleTarget.id, { nextFollowUp: newDate });
    showToast('Follow-up rescheduled');
    setRescheduleTarget(null);
  };

  return (
    <Layout title="Today's Calls" showBack>
      {todaysCustomers.length === 0 ? (
        <div className="text-center py-14 text-sm text-gray-400">🎉 No calls scheduled for today.</div>
      ) : (
        <div className="space-y-3">
          {todaysCustomers.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl shadow-card p-4">
              <div className="flex items-start justify-between mb-1">
                <h3 className="font-bold text-gray-900">{c.name}</h3>
              </div>
              <p className="text-xs text-gray-500 mb-1">📞 {c.mobile}</p>
              <p className="text-xs text-gray-400 mb-1">Last call: {formatDateDMY(c.lastCallDate)}</p>
              <p className="text-xs text-gray-600 mb-3 line-clamp-2">Last note: {lastNoteFor(c.id)}</p>

              <div className="grid grid-cols-4 gap-2">
                <a href={telLink(c.mobile)} className="flex flex-col items-center gap-0.5 py-2 rounded-xl bg-active-bg text-active text-[10px] font-semibold">📞 Call</a>
                <a href={whatsappLink(c.whatsapp || c.mobile)} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-0.5 py-2 rounded-xl bg-green-50 text-green-700 text-[10px] font-semibold">💬 WA</a>
                <button onClick={() => setCallTarget(c)} className="flex flex-col items-center gap-0.5 py-2 rounded-xl bg-primary/10 text-primary text-[10px] font-semibold">✅ Done</button>
                <button onClick={() => { setRescheduleTarget(c); setNewDate(c.nextFollowUp || todayISO()); }} className="flex flex-col items-center gap-0.5 py-2 rounded-xl bg-followup-bg text-followup text-[10px] font-semibold">📅 Reschedule</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {callTarget && <CallNoteModal open={!!callTarget} customer={callTarget} onClose={() => setCallTarget(null)} />}

      {rescheduleTarget && (
        <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/40 p-4" onClick={() => setRescheduleTarget(null)}>
          <div className="bg-white rounded-2xl w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-bold text-gray-900 mb-3">Reschedule Follow-up</h3>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">New Follow-up Date</label>
            <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm mb-5" />
            <div className="flex gap-3">
              <button onClick={() => setRescheduleTarget(null)} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm">Cancel</button>
              <button onClick={handleReschedule} className="flex-[2] py-2.5 rounded-xl bg-primary text-white font-semibold text-sm">SAVE</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
