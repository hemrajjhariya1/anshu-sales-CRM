import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function Welcome() {
  const { saveUserName } = useApp();
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleContinue = () => {
    if (!name.trim()) {
      setError('Please enter your name to continue');
      return;
    }
    saveUserName(name.trim());
  };

  return (
    <div className="min-h-screen bg-primary flex flex-col items-center justify-center px-6 text-white">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center text-3xl mx-auto mb-4">👋</div>
          <h1 className="text-2xl font-extrabold mb-1">Welcome to CRM</h1>
          <p className="text-white/75 text-sm">ANSHU SALES & ENGINEERING</p>
          <p className="text-white/60 text-xs">Shree Ganesh Wires</p>
        </div>

        <label className="text-sm font-semibold mb-2 block">Enter Your Name</label>
        <input
          value={name}
          onChange={(e) => { setName(e.target.value); setError(''); }}
          placeholder="e.g. Anshu Kumar"
          className="w-full px-4 py-3 rounded-xl text-gray-900 text-sm mb-1.5 focus:outline-none"
          onKeyDown={(e) => e.key === 'Enter' && handleContinue()}
        />
        {error && <p className="text-yellow-200 text-xs mb-2">{error}</p>}

        <button
          onClick={handleContinue}
          className="w-full mt-4 py-3 rounded-xl bg-white text-primary font-bold text-sm active:scale-[0.98] transition-transform"
        >
          Get Started
        </button>

        <p className="text-center text-white/50 text-xs mt-6">No login. No password. No registration.</p>
      </div>
    </div>
  );
}
