import React from 'react';
import { formatDateTimeDisplay, formatDateDMY } from '../utils/dateUtils.js';
import { ACTIVITY_TYPE } from '../utils/helpers.js';

const ICONS = {
  [ACTIVITY_TYPE.CALL]: '📞',
  [ACTIVITY_TYPE.WHATSAPP]: '💬',
  [ACTIVITY_TYPE.NOTE]: '📝',
  [ACTIVITY_TYPE.FOLLOWUP_SCHEDULED]: '📅',
  [ACTIVITY_TYPE.CUSTOMER_CREATED]: '✨'
};

const LABELS = {
  [ACTIVITY_TYPE.CALL]: 'Call completed',
  [ACTIVITY_TYPE.WHATSAPP]: 'WhatsApp communication',
  [ACTIVITY_TYPE.NOTE]: 'Note',
  [ACTIVITY_TYPE.FOLLOWUP_SCHEDULED]: 'Follow-up scheduled',
  [ACTIVITY_TYPE.CUSTOMER_CREATED]: 'Customer added'
};

export default function ActivityTimeline({ activities }) {
  const sorted = [...activities].sort((a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')));

  if (sorted.length === 0) {
    return (
      <div className="text-center py-10 text-sm text-gray-400">
        No activity yet. Log a call, WhatsApp message or note to build the timeline.
      </div>
    );
  }

  return (
    <div className="relative pl-5">
      <div className="absolute left-[7px] top-1 bottom-1 w-px bg-gray-200" />
      <div className="space-y-4">
        {sorted.map((a) => (
          <div key={a.id} className="relative">
            <div className="absolute -left-5 top-1 w-3.5 h-3.5 rounded-full bg-white border-2 border-primary" />
            <div className="bg-white rounded-xl shadow-card p-3.5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-gray-800">
                  {ICONS[a.type] || '•'} {formatDateTimeDisplay(a.date, a.time)}
                </span>
              </div>
              <div className="text-[11px] uppercase tracking-wide text-gray-400 font-semibold mb-1">{LABELS[a.type] || a.type}</div>
              {a.note && <p className="text-sm text-gray-700 whitespace-pre-wrap">{a.note}</p>}
              {a.nextFollowUp && (
                <p className="text-xs text-followup font-semibold mt-1.5">
                  Next follow-up: {formatDateDMY(a.nextFollowUp)}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
