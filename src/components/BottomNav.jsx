import React from 'react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', icon: '🏠', label: 'Dashboard', end: true },
  { to: '/customers', icon: '👥', label: 'Customers' },
  { to: '/follow-ups', icon: '📅', label: 'Follow-ups' },
  { to: '/customers/new', icon: '➕', label: 'Add' },
  { to: '/settings', icon: '⚙️', label: 'Settings' }
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 flex md:hidden pb-[env(safe-area-inset-bottom)]">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold ${
              isActive ? 'text-primary' : 'text-gray-400'
            }`
          }
        >
          <span className="text-xl leading-none">{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
