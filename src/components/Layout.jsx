import React from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from './BottomNav.jsx';
import Sidebar from './Sidebar.jsx';

export default function Layout({ title, children, showBack = false }) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-surface md:flex">
      <Sidebar />
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-primary text-white px-4 py-3 flex items-center gap-3 shadow-sm md:hidden">
          {showBack && (
            <button onClick={() => navigate(-1)} className="text-xl leading-none">←</button>
          )}
          <div>
            <h1 className="font-bold text-base leading-tight">{title || 'ANSHU SALES & ENGINEERING'}</h1>
            {!title && <p className="text-[11px] text-white/80">Shree Ganesh Wires</p>}
          </div>
        </header>
        <main className="px-4 py-4 pb-24 md:pb-8 md:px-8 md:py-8 max-w-5xl mx-auto">
          {title && <h1 className="hidden md:block text-2xl font-extrabold text-gray-900 mb-6">{title}</h1>}
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
