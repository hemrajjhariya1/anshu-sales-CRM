import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { todayISO } from '../utils/dateUtils.js';

const EMPTY = {
  itemName: '', description: '', quantity: '', unit: 'PCS', rate: '', orderDate: todayISO(), status: 'PENDING', notes: ''
};

export default function ItemForm({ open, customerId, editItem, onClose }) {
  const { addItem, updateItem, showToast } = useApp();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editItem) setForm({ ...EMPTY, ...editItem });
    else setForm(EMPTY);
  }, [editItem, open]);

  if (!open) return null;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const amount = (Number(form.quantity) || 0) * (Number(form.rate) || 0);

  const handleSave = async () => {
    if (!form.itemName.trim()) {
      showToast('Item name is required', 'error');
      return;
    }
    setSaving(true);
    const payload = { ...form, quantity: Number(form.quantity) || 0, rate: Number(form.rate) || 0, amount };
    if (editItem) await updateItem(editItem.id, payload);
    else await addItem({ ...payload, customerId });
    setSaving(false);
    showToast(editItem ? 'Item updated' : 'Item added');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md p-5 max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-base font-bold text-gray-900 mb-4">{editItem ? 'Edit Item' : 'Add Item / Order'}</h3>

        <label className="text-xs font-semibold text-gray-600 mb-1 block">Item Name</label>
        <input value={form.itemName} onChange={(e) => set('itemName', e.target.value)} placeholder="e.g. Chainlink 4x4"
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm mb-3" />

        <label className="text-xs font-semibold text-gray-600 mb-1 block">Description</label>
        <input value={form.description} onChange={(e) => set('description', e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm mb-3" />

        <div className="grid grid-cols-3 gap-3 mb-3">
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Quantity</label>
            <input type="number" value={form.quantity} onChange={(e) => set('quantity', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Unit</label>
            <input value={form.unit} onChange={(e) => set('unit', e.target.value)} placeholder="KG/PCS/Bundle"
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Rate</label>
            <input type="number" value={form.rate} onChange={(e) => set('rate', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm" />
          </div>
        </div>

        <div className="text-xs text-gray-500 mb-3">Amount: <b className="text-gray-800">₹{amount.toLocaleString('en-IN')}</b></div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Order Date</label>
            <input type="date" value={form.orderDate} onChange={(e) => set('orderDate', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Status</label>
            <select value={form.status} onChange={(e) => set('status', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm">
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        <label className="text-xs font-semibold text-gray-600 mb-1 block">Notes</label>
        <textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={2}
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm mb-5 resize-none" />

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="flex-[2] py-2.5 rounded-xl bg-primary text-white font-semibold text-sm disabled:opacity-60">
            {saving ? 'Saving…' : 'SAVE ITEM'}
          </button>
        </div>
      </div>
    </div>
  );
}
