import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { todayISO, nowTime24 } from '../utils/dateUtils.js';
import { ACTIVITY_TYPE } from '../utils/helpers.js';

export default function CallNoteModal({ open, customer, onClose }) {
  const { logInteraction, showToast } = useApp();
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState(nowTime24());
  const [note, setNote] = useState('');
  const [nextFollowUp, setNextFollowUp] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSave = async () => {
    if (!note.trim()) {
      showToast('Please describe what was discussed', 'error');
      return;
    }
    setSaving(true);
    await logInteraction({
      customerId: customer.id,
      type: ACTIVITY_TYPE.CALL,
      note: note.trim(),
      date,
      time,
      nextFollowUp: nextFollowUp || null
    });
    setSaving(false);
    showToast('Call saved & follow-up scheduled');
    setNote(''); setNextFollowUp('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md p-5 max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-base font-bold text-gray-900 mb-0.5">📞 Add Call Note</h3>
        <p className="text-xs text-gray-500 mb-4">{customer.name}</p>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Call Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Call Time</label>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm" />
          </div>
        </div>

        <label className="text-xs font-semibold text-gray-600 mb-1 block">What was discussed?</label>
        <textarea
          value={note} onChange={(e) => setNote(e.target.value)} rows={3}
          placeholder="e.g. Customer ne 4x4 chainlink ka rate poocha..."
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm mb-3 resize-none"
        />

        <label className="text-xs font-semibold text-gray-600 mb-1 block">Next Follow-up Date</label>
        <input type="date" value={nextFollowUp} onChange={(e) => setNextFollowUp(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm mb-5" />

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm">Cancel</button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-[2] py-2.5 rounded-xl bg-primary text-white font-semibold text-sm disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'SAVE CALL & SCHEDULE FOLLOW-UP'}
          </button>
        </div>
      </div>
    </div>
  );
}
