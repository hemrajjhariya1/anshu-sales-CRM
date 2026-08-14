import React from 'react';
import { useNavigate } from 'react-router-dom';

const TONES = {
  primary: 'bg-primary text-white',
  active: 'bg-active text-white',
  followup: 'bg-followup text-white',
  overdue: 'bg-overdue text-white',
  light: 'bg-white text-gray-900 border border-gray-200'
};

export default function DashboardCard({ label, value, icon, to, tone = 'light' }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => to && navigate(to)}
      className={`text-left rounded-2xl p-4 shadow-card active:scale-[0.98] transition-transform ${TONES[tone]}`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="text-3xl font-extrabold leading-none mb-1">{value}</div>
      <div className={`text-xs font-semibold ${tone === 'light' ? 'text-gray-500' : 'text-white/85'}`}>{label}</div>
    </button>
  );
}
