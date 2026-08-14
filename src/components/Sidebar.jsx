import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

const NAV_ITEMS = [
  { to: '/', icon: '🏠', label: 'Dashboard', end: true },
  { to: '/customers', icon: '👥', label: 'Customers' },
  { to: '/follow-ups', icon: '📅', label: 'Follow-ups' },
  { to: '/customers/new', icon: '➕', label: 'Add Customer' },
  { to: '/settings', icon: '⚙️', label: 'Settings' }
];

export default function Sidebar() {
  const { userName } = useApp();
  return (
    <aside className="hidden md:flex flex-col w-64 shrink-0 bg-white border-r border-gray-200 h-screen sticky top-0 px-4 py-6">
      <div className="mb-8 px-2">
        <div className="text-lg font-extrabold text-primary leading-tight">ANSHU SALES<br />& ENGINEERING</div>
        <div className="text-xs text-gray-500 mt-0.5">Shree Ganesh Wires</div>
      </div>
      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                isActive ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto px-3 py-3 rounded-xl bg-surface text-xs text-gray-500">
        {userName ? <>Signed in as <b className="text-gray-700">{userName}</b></> : 'Welcome'}
      </div>
    </aside>
  );
}
