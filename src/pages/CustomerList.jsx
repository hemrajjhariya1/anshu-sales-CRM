import React, { useMemo, useState } from 'react';
import Layout from '../components/Layout.jsx';
import SearchBar from '../components/SearchBar.jsx';
import CustomerCard from '../components/CustomerCard.jsx';
import { useApp } from '../context/AppContext.jsx';
import { STATUS, STATUS_LABEL } from '../utils/helpers.js';
import { followUpBucket } from '../utils/dateUtils.js';

const SORTS = [
  { key: 'name_asc', label: 'Name A-Z' },
  { key: 'name_desc', label: 'Name Z-A' },
  { key: 'newest', label: 'Newest Customer' },
  { key: 'oldest', label: 'Oldest Customer' },
  { key: 'next_followup', label: 'Next Follow-up' },
  { key: 'last_contact', label: 'Last Contact' }
];

const FOLLOWUP_FILTERS = ['all', 'today', 'overdue', 'tomorrow', 'this_week', 'upcoming', 'none'];

export default function CustomerList() {
  const { customers, items, loading } = useApp();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [followUp, setFollowUp] = useState('all');
  const [sort, setSort] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let list = customers;

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      const matchingCustomerIdsFromItems = new Set(
        items.filter((it) => (it.itemName || '').toLowerCase().includes(q)).map((it) => it.customerId)
      );
      list = list.filter((c) =>
        (c.name || '').toLowerCase().includes(q) ||
        (c.company || '').toLowerCase().includes(q) ||
        (c.mobile || '').includes(q) ||
        (c.city || '').toLowerCase().includes(q) ||
        matchingCustomerIdsFromItems.has(c.id)
      );
    }

    if (status !== 'all') list = list.filter((c) => c.status === status);
    if (followUp !== 'all') list = list.filter((c) => followUpBucket(c.nextFollowUp) === followUp);

    const sorted = [...list];
    switch (sort) {
      case 'name_asc': sorted.sort((a, b) => (a.name || '').localeCompare(b.name || '')); break;
      case 'name_desc': sorted.sort((a, b) => (b.name || '').localeCompare(a.name || '')); break;
      case 'newest': sorted.sort((a, b) => (b.createdDate || '').localeCompare(a.createdDate || '')); break;
      case 'oldest': sorted.sort((a, b) => (a.createdDate || '').localeCompare(b.createdDate || '')); break;
      case 'next_followup': sorted.sort((a, b) => (a.nextFollowUp || '9999').localeCompare(b.nextFollowUp || '9999')); break;
      case 'last_contact': sorted.sort((a, b) => (b.lastCallDate || '').localeCompare(a.lastCallDate || '')); break;
      default: break;
    }
    return sorted;
  }, [customers, items, query, status, followUp, sort]);

  return (
    <Layout title="Customers">
      <div className="space-y-3 mb-4">
        <SearchBar value={query} onChange={setQuery} />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters((s) => !s)}
            className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-gray-600 flex items-center gap-1.5"
          >
            🔧 Filters {showFilters ? '▲' : '▼'}
          </button>
          <span className="text-xs text-gray-400">{filtered.length} of {customers.length}</span>
        </div>

        {showFilters && (
          <div className="bg-white rounded-2xl shadow-card p-4 space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Status</label>
              <div className="flex flex-wrap gap-2">
                {['all', ...Object.values(STATUS)].map((s) => (
                  <button key={s} onClick={() => setStatus(s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold ${status === s ? 'bg-primary text-white' : 'bg-surface text-gray-600'}`}>
                    {s === 'all' ? 'All' : STATUS_LABEL[s]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Follow-up</label>
              <div className="flex flex-wrap gap-2">
                {FOLLOWUP_FILTERS.map((f) => (
                  <button key={f} onClick={() => setFollowUp(f)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${followUp === f ? 'bg-primary text-white' : 'bg-surface text-gray-600'}`}>
                    {f.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Sort By</label>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm">
                {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-400 text-sm">Loading…</div>
      ) : filtered.length === 0 ? (
        <EmptyState hasCustomers={customers.length > 0} />
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {filtered.map((c) => <CustomerCard key={c.id} customer={c} />)}
        </div>
      )}
    </Layout>
  );
}

function EmptyState({ hasCustomers }) {
  return (
    <div className="text-center py-14">
      <div className="text-4xl mb-3">{hasCustomers ? '🔍' : '👥'}</div>
      <p className="text-sm text-gray-500">
        {hasCustomers ? 'No customers match your search or filters.' : 'No customers yet. Add your first customer to get started.'}
      </p>
    </div>
  );
}
