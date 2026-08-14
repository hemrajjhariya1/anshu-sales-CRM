import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import ActivityTimeline from '../components/ActivityTimeline.jsx';
import CallNoteModal from '../components/CallNoteModal.jsx';
import WhatsAppNoteModal from '../components/WhatsAppNoteModal.jsx';
import NoteModal from '../components/NoteModal.jsx';
import ItemForm from '../components/ItemForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useApp } from '../context/AppContext.jsx';
import { telLink, whatsappLink, currency, ACTIVITY_TYPE } from '../utils/helpers.js';
import { formatDateDMY, followUpBucket, daysOverdue } from '../utils/dateUtils.js';

const TABS = ['Overview', 'History', 'Items', 'Follow-ups', 'Notes'];

export default function CustomerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customers, getCustomerActivities, getCustomerItems, deleteCustomer, deleteItem, showToast } = useApp();
  const [tab, setTab] = useState('Overview');
  const [callOpen, setCallOpen] = useState(false);
  const [waOpen, setWaOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [itemFormOpen, setItemFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null);

  const customer = customers.find((c) => c.id === id);
  const activities = getCustomerActivities(id);
  const items = getCustomerItems(id);

  const notes = useMemo(() => activities.filter((a) => a.type === ACTIVITY_TYPE.NOTE), [activities]);
  const followUpActivities = useMemo(
    () => activities.filter((a) => a.nextFollowUp).sort((a, b) => b.date.localeCompare(a.date)),
    [activities]
  );

  if (!customer) {
    return (
      <Layout title="Customer" showBack>
        <div className="text-center py-16 text-gray-400 text-sm">Customer not found.</div>
      </Layout>
    );
  }

  const bucket = followUpBucket(customer.nextFollowUp);

  const handleDelete = async () => {
    await deleteCustomer(id);
    showToast('Customer deleted');
    navigate('/customers');
  };

  return (
    <Layout title={customer.name} showBack>
      <div className="bg-white rounded-2xl shadow-card p-4 mb-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h2 className="text-lg font-extrabold text-gray-900">{customer.name}</h2>
            {customer.company && <p className="text-sm text-gray-500">{customer.company}</p>}
          </div>
          <StatusBadge status={customer.status} />
        </div>
        <div className="text-xs text-gray-500 space-y-0.5">
          <div>📍 {[customer.city, customer.state].filter(Boolean).join(', ') || '—'}</div>
          <div>
            Next follow-up: <b className="text-gray-800">{formatDateDMY(customer.nextFollowUp)}</b>
            {bucket === 'overdue' && <span className="text-overdue font-semibold ml-1.5">OVERDUE · {daysOverdue(customer.nextFollowUp)}d</span>}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 mt-4">
          <a href={telLink(customer.mobile)} onClick={() => setTimeout(() => setCallOpen(true), 300)}
            className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-active-bg text-active text-[11px] font-semibold">
            📞 Call
          </a>
          <a href={whatsappLink(customer.whatsapp || customer.mobile)} target="_blank" rel="noreferrer"
            onClick={() => setTimeout(() => setWaOpen(true), 300)}
            className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-green-50 text-green-700 text-[11px] font-semibold">
            💬 WhatsApp
          </a>
          <button onClick={() => setNoteOpen(true)} className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-followup-bg text-followup text-[11px] font-semibold">
            📝 Note
          </button>
          <button onClick={() => navigate(`/customers/${id}/edit`)} className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-primary/10 text-primary text-[11px] font-semibold">
            ✏️ Edit
          </button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 mb-4 scrollbar-none">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold ${tab === t ? 'bg-primary text-white' : 'bg-white border border-gray-200 text-gray-600'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Overview' && (
        <div className="bg-white rounded-2xl shadow-card p-4 space-y-2.5 text-sm">
          <Row label="Mobile" value={customer.mobile} />
          <Row label="WhatsApp" value={customer.whatsapp || customer.mobile} />
          <Row label="Address" value={customer.address} />
          <Row label="City" value={customer.city} />
          <Row label="State" value={customer.state} />
          <Row label="Customer Type" value={customer.customerType} />
          <Row label="Created Date" value={formatDateDMY(customer.createdDate)} />
          <Row label="Last Call" value={formatDateDMY(customer.lastCallDate)} />
          <Row label="Next Follow-up" value={formatDateDMY(customer.nextFollowUp)} />
          <button
            onClick={() => setConfirmDelete(true)}
            className="w-full mt-3 py-2.5 rounded-xl border border-overdue text-overdue text-sm font-semibold"
          >
            🗑️ Delete Customer
          </button>
        </div>
      )}

      {tab === 'History' && <ActivityTimeline activities={activities} />}

      {tab === 'Items' && (
        <div>
          <button onClick={() => { setEditingItem(null); setItemFormOpen(true); }}
            className="w-full mb-3 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold">
            ➕ Add Item / Order
          </button>
          {items.length === 0 ? (
            <div className="text-center py-10 text-sm text-gray-400">No items added yet.</div>
          ) : (
            <div className="space-y-2.5">
              {items.map((it) => (
                <div key={it.id} className="bg-white rounded-2xl shadow-card p-4">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-gray-900 text-sm">{it.itemName}</h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-surface text-gray-600">{it.status}</span>
                  </div>
                  {it.description && <p className="text-xs text-gray-500 mb-1">{it.description}</p>}
                  <p className="text-sm text-gray-700">{it.quantity} {it.unit} × {currency(it.rate)} = <b>{currency(it.amount)}</b></p>
                  <p className="text-xs text-gray-400 mt-1">Order date: {formatDateDMY(it.orderDate)}</p>
                  <div className="flex gap-2 mt-2.5">
                    <button onClick={() => { setEditingItem(it); setItemFormOpen(true); }} className="flex-1 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-semibold">Edit</button>
                    <button onClick={() => setConfirmDeleteItem(it.id)} className="flex-1 py-1.5 rounded-lg bg-overdue-bg text-overdue text-xs font-semibold">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'Follow-ups' && (
        <div className="space-y-2.5">
          {followUpActivities.length === 0 ? (
            <div className="text-center py-10 text-sm text-gray-400">No follow-ups scheduled yet.</div>
          ) : followUpActivities.map((a) => (
            <div key={a.id} className="bg-white rounded-2xl shadow-card p-3.5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-800">{formatDateDMY(a.nextFollowUp)}</p>
                <p className="text-xs text-gray-500">from {formatDateDMY(a.date)} activity</p>
              </div>
              <span className="text-[10px] font-bold text-gray-400 uppercase">{a.type}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'Notes' && (
        <div className="space-y-2.5">
          <button onClick={() => setNoteOpen(true)} className="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-semibold">➕ Add Note</button>
          {notes.length === 0 ? (
            <div className="text-center py-10 text-sm text-gray-400">No notes yet.</div>
          ) : notes.map((n) => (
            <div key={n.id} className="bg-white rounded-2xl shadow-card p-3.5">
              <p className="text-xs text-gray-400 mb-1">{formatDateDMY(n.date)} {n.time}</p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{n.note}</p>
            </div>
          ))}
        </div>
      )}

      <CallNoteModal open={callOpen} customer={customer} onClose={() => setCallOpen(false)} />
      <WhatsAppNoteModal open={waOpen} customer={customer} onClose={() => setWaOpen(false)} />
      <NoteModal open={noteOpen} customer={customer} onClose={() => setNoteOpen(false)} />
      <ItemForm open={itemFormOpen} customerId={id} editItem={editingItem} onClose={() => setItemFormOpen(false)} />
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this customer?"
        message="This will permanently delete the customer and all related history."
        confirmLabel="Delete" danger
        onCancel={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      />
      <ConfirmDialog
        open={!!confirmDeleteItem}
        title="Delete this item?"
        message="This item and its details will be permanently removed."
        confirmLabel="Delete" danger
        onCancel={() => setConfirmDeleteItem(null)}
        onConfirm={async () => { await deleteItem(confirmDeleteItem); setConfirmDeleteItem(null); showToast('Item deleted'); }}
      />
    </Layout>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-3 py-1.5 border-b border-gray-50 last:border-0">
      <span className="text-gray-500">{label}</span>
      <span className="text-gray-800 font-medium text-right">{value || '—'}</span>
    </div>
  );
}
