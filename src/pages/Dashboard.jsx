import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import DashboardCard from '../components/DashboardCard.jsx';
import { useApp } from '../context/AppContext.jsx';
import { followUpBucket } from '../utils/dateUtils.js';

export default function Dashboard() {
  const { customers, userName, loading } = useApp();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const s = { total: customers.length, today: 0, overdue: 0, tomorrow: 0, thisWeek: 0 };
    customers.forEach((c) => {
      const b = followUpBucket(c.nextFollowUp);
      if (b === 'today') s.today++;
      if (b === 'overdue') s.overdue++;
      if (b === 'tomorrow') s.tomorrow++;
      if (b === 'this_week') s.thisWeek++;
    });
    return s;
  }, [customers]);

  return (
    <Layout>
      <div className="mb-5 md:hidden">
        <p className="text-sm text-gray-500">{userName ? `Welcome back, ${userName}` : 'Welcome'}</p>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-400 text-sm">Loading…</div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 mb-6">
            <DashboardCard label="TOTAL CUSTOMERS" value={stats.total} icon="👥" to="/customers" tone="primary" />
            <DashboardCard label="TODAY'S FOLLOW-UP" value={stats.today} icon="📅" to="/follow-ups?tab=today" tone="followup" />
            <DashboardCard label="OVERDUE" value={stats.overdue} icon="🔴" to="/follow-ups?tab=overdue" tone="overdue" />
            <DashboardCard label="TOMORROW" value={stats.tomorrow} icon="⏭️" to="/follow-ups?tab=tomorrow" tone="light" />
            <DashboardCard label="THIS WEEK" value={stats.thisWeek} icon="🗓️" to="/follow-ups?tab=this_week" tone="active" />
          </div>

          <h2 className="text-sm font-bold text-gray-700 mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <QuickAction icon="➕" label="Add Customer" onClick={() => navigate('/customers/new')} />
            <QuickAction icon="📞" label="Today's Calls" onClick={() => navigate('/todays-calls')} />
            <QuickAction icon="🔴" label="Overdue" onClick={() => navigate('/follow-ups?tab=overdue')} />
            <QuickAction icon="📅" label="Follow-ups" onClick={() => navigate('/follow-ups')} />
            <QuickAction icon="👥" label="All Customers" onClick={() => navigate('/customers')} />
            <QuickAction icon="📤" label="Backup" onClick={() => navigate('/settings')} />
          </div>

          {stats.overdue > 0 && (
            <div className="mt-6 bg-overdue-bg text-overdue rounded-2xl p-4 text-sm font-medium flex items-center justify-between">
              <span>🔴 You have {stats.overdue} overdue follow-up{stats.overdue > 1 ? 's' : ''}</span>
              <button onClick={() => navigate('/follow-ups?tab=overdue')} className="font-bold underline shrink-0 ml-2">View</button>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}

function QuickAction({ icon, label, onClick }) {
  return (
    <button onClick={onClick} className="bg-white rounded-2xl shadow-card p-4 flex flex-col items-center gap-2 active:scale-[0.98] transition-transform">
      <span className="text-2xl">{icon}</span>
      <span className="text-xs font-semibold text-gray-700 text-center">{label}</span>
    </button>
  );
}
