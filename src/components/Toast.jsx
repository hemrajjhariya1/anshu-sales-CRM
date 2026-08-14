import React from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function ToastHost() {
  const { toasts } = useApp();
  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-[92%] max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`px-4 py-3 rounded-xl shadow-card text-sm font-medium text-white text-center animate-[fadein_.15s_ease-out] ${
            t.type === 'error' ? 'bg-overdue' : t.type === 'info' ? 'bg-primary' : 'bg-active'
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
