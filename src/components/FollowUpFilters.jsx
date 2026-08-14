import React, { useState } from 'react';

const TABS = [
  { key: 'overdue', label: 'Overdue' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'today', label: 'Today' },
  { key: 'tomorrow', label: 'Tomorrow' },
  { key: 'next_7_days', label: 'Next 7 Days' },
  { key: 'this_week', label: 'This Week' },
  { key: 'next_week', label: 'Next Week' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'none', label: 'No Follow-up' },
  { key: 'custom', label: 'Custom Range' }
];

export default function FollowUpFilters({ active, onChange, range, onRangeChange }) {
  const [showRange, setShowRange] = useState(active === 'custom');

  const handleTab = (key) => {
    onChange(key);
    setShowRange(key === 'custom');
  };

  return (
    <div className="mb-4">
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-none">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => handleTab(t.key)}
            className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap ${
              active === t.key ? 'bg-primary text-white' : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {showRange && (
        <div className="flex gap-3 mt-3">
          <div className="flex-1">
            <label className="text-xs font-semibold text-gray-600 mb-1 block">From Date</label>
            <input type="date" value={range.from} onChange={(e) => onRangeChange({ ...range, from: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm" />
          </div>
          <div className="flex-1">
            <label className="text-xs font-semibold text-gray-600 mb-1 block">To Date</label>
            <input type="date" value={range.to} onChange={(e) => onRangeChange({ ...range, to: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm" />
          </div>
        </div>
      )}
    </div>
  );
}
