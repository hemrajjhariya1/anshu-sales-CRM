import React from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import { telLink, whatsappLink } from '../utils/helpers.js';
import { formatDateDMY, followUpBucket, daysOverdue } from '../utils/dateUtils.js';

export default function CustomerCard({ customer }) {
  const navigate = useNavigate();
  const bucket = followUpBucket(customer.nextFollowUp);

  return (
    <div className="bg-white rounded-2xl shadow-card p-4">
      <div
        className="flex items-start justify-between gap-2 cursor-pointer"
        onClick={() => navigate(`/customers/${customer.id}`)}
      >
        <div className="min-w-0">
          <h3 className="font-bold text-gray-900 truncate">{customer.name}</h3>
          {customer.company && <p className="text-xs text-gray-500 truncate">{customer.company}</p>}
        </div>
        <StatusBadge status={customer.status} />
      </div>

      <div className="mt-2 space-y-1 text-sm text-gray-600">
        <div className="flex items-center gap-1.5">📞 <span>{customer.mobile || '—'}</span></div>
        <div className="flex items-center justify-between text-xs">
          <span>Next follow-up: <b className="text-gray-800">{formatDateDMY(customer.nextFollowUp)}</b></span>
          {bucket === 'overdue' && (
            <span className="text-overdue font-semibold">OVERDUE · {daysOverdue(customer.nextFollowUp)}d</span>
          )}
        </div>
        <div className="text-xs text-gray-400">Last contact: {formatDateDMY(customer.lastCallDate)}</div>
      </div>

      <div className="mt-3 grid grid-cols-4 gap-2">
        <a
          href={telLink(customer.mobile)}
          onClick={(e) => e.stopPropagation()}
          className="flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl bg-active-bg text-active text-[11px] font-semibold"
        >
          📞 Call
        </a>
        <a
          href={whatsappLink(customer.whatsapp || customer.mobile)}
          target="_blank" rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl bg-green-50 text-green-700 text-[11px] font-semibold"
        >
          💬 WA
        </a>
        <button
          onClick={() => navigate(`/customers/${customer.id}`)}
          className="flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl bg-gray-100 text-gray-700 text-[11px] font-semibold"
        >
          👁 View
        </button>
        <button
          onClick={() => navigate(`/customers/${customer.id}/edit`)}
          className="flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl bg-primary/10 text-primary text-[11px] font-semibold"
        >
          ✏️ Edit
        </button>
      </div>
    </div>
  );
}
