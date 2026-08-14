import React from 'react';
import { STATUS_COLORS, STATUS_LABEL } from '../utils/helpers.js';

export default function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] || STATUS_COLORS.ACTIVE;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {STATUS_LABEL[status] || status}
    </span>
  );
}
