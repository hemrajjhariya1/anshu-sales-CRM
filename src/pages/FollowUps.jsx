import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import FollowUpFilters from '../components/FollowUpFilters.jsx';
import CustomerCard from '../components/CustomerCard.jsx';
import { useApp } from '../context/AppContext.jsx';
import {
  followUpBucket, todayISO, addDays, isInRange,
  startOfNextWeekISO, endOfNextWeekISO, yesterdayISO
} from '../utils/dateUtils.js';

export default function FollowUps() {
  const { customers, loading } = useApp();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overdue';
  const [tab, setTab] = useState(initialTab);
  const [range, setRange] = useState({ from: todayISO(), to: addDays(todayISO(), 7) });

  useEffect(() => {
    if (searchParams.get('tab')) setTab(searchParams.get('tab'));
  }, [searchParams]);

  const filtered = useMemo(() => {
    let list = customers.filter((c) => {
      if (tab === 'custom') return isInRange(c.nextFollowUp, range.from, range.to);
      if (tab === 'next_week') return c.nextFollowUp >= startOfNextWeekISO() && c.nextFollowUp <= endOfNextWeekISO();
      if (tab === 'next_7_days') return isInRange(c.nextFollowUp, todayISO(), addDays(todayISO(), 7));
      if (tab === 'yesterday') return c.nextFollowUp === yesterdayISO();
      if (tab === 'none') return !c.nextFollowUp;
      return followUpBucket(c.nextFollowUp) === tab;
    });
    return list.sort((a, b) => (a.nextFollowUp || '9999').localeCompare(b.nextFollowUp || '9999'));
  }, [customers, tab, range]);

  return (
    <Layout title="Follow-ups">
      <FollowUpFilters active={tab} onChange={setTab} range={range} onRangeChange={setRange} />

      {loading ? (
        <div className="text-center py-10 text-gray-400 text-sm">Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-14 text-sm text-gray-400">No customers in this filter.</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {filtered.map((c) => <CustomerCard key={c.id} customer={c} />)}
        </div>
      )}
    </Layout>
  );
}
