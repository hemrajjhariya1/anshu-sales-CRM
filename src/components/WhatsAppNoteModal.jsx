import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { todayISO, nowTime24 } from '../utils/dateUtils.js';
import { ACTIVITY_TYPE } from '../utils/helpers.js';

export default function WhatsAppNoteModal({ open, customer, onClose }) {
  const { logInteraction, showToast } = useApp();
  const [note, setNote] = useState('');
  const [nextFollowUp, setNextFollowUp] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSave = async () => {
    if (!note.trim()) {
      showToast('Please add a note', 'error');
      return;
    }
    setSaving(true);
    await logInteraction({
      customerId: customer.id,
      type: ACTIVITY_TYPE.WHATSAPP,
      note: note.trim(),
      date: todayISO(),
      time: nowTime24(),
      nextFollowUp: nextFollowUp || null
    });
    setSaving(false);
    showToast('WhatsApp note saved');
    setNote(''); setNextFollowUp('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md p-5 max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-base font-bold text-gray-900 mb-0.5">💬 WhatsApp Note</h3>
        <p className="text-xs text-gray-500 mb-4">{customer.name}</p>

        <label className="text-xs font-semibold text-gray-600 mb-1 block">What happened?</label>
        <textarea
          value={note} onChange={(e) => setNote(e.target.value)} rows={3}
          placeholder="e.g. Rate list WhatsApp par bheji..."
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm mb-3 resize-none"
        />

        <label className="text-xs font-semibold text-gray-600 mb-1 block">Next Follow-up Date (optional)</label>
        <input type="date" value={nextFollowUp} onChange={(e) => setNextFollowUp(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm mb-5" />

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm">Cancel</button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-[2] py-2.5 rounded-xl bg-active text-white font-semibold text-sm disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'SAVE WHATSAPP NOTE'}
          </button>
        </div>
      </div>
    </div>
  );
}
