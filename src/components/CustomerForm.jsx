import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { STATUS, STATUS_LABEL } from '../utils/helpers.js';

const EMPTY = {
  name: '', mobile: '', whatsapp: '', company: '', address: '', city: '', state: '',
  customerType: '', status: STATUS.ACTIVE, notes: '', nextFollowUp: ''
};

export default function CustomerForm({ existing }) {
  const { addCustomer, updateCustomer, showToast } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (existing) setForm({ ...EMPTY, ...existing });
  }, [existing]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Customer name is required';
    if (!form.mobile.trim()) e.mobile = 'Mobile number is required';
    else if (!/^[+\d][\d\s-]{7,14}$/.test(form.mobile.trim())) e.mobile = 'Enter a valid mobile number';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      showToast('Please fix the errors in the form', 'error');
      return;
    }
    setSaving(true);
    try {
      if (existing) {
        await updateCustomer(existing.id, form);
        showToast('Customer updated');
        navigate(`/customers/${existing.id}`);
      } else {
        const c = await addCustomer(form);
        showToast('Customer added');
        navigate(`/customers/${c.id}`);
      }
    } catch (err) {
      showToast('Something went wrong. Please try again.', 'error');
    }
    setSaving(false);
  };

  const inputCls = (field) =>
    `w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 ${
      errors[field] ? 'border-overdue' : 'border-gray-200'
    }`;

  return (
    <div className="bg-white rounded-2xl shadow-card p-4 space-y-4">
      <div>
        <label className="text-xs font-semibold text-gray-600 mb-1 block">Customer Name *</label>
        <input value={form.name} onChange={(e) => set('name', e.target.value)} className={inputCls('name')} placeholder="e.g. Rajesh Traders" />
        {errors.name && <p className="text-xs text-overdue mt-1">{errors.name}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-gray-600 mb-1 block">Mobile Number *</label>
          <input value={form.mobile} onChange={(e) => set('mobile', e.target.value)} className={inputCls('mobile')} placeholder="9876543210" />
          {errors.mobile && <p className="text-xs text-overdue mt-1">{errors.mobile}</p>}
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-600 mb-1 block">WhatsApp Number</label>
          <input value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} className={inputCls('whatsapp')} placeholder="Same as mobile if blank" />
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-gray-600 mb-1 block">Company / Firm Name</label>
        <input value={form.company} onChange={(e) => set('company', e.target.value)} className={inputCls('company')} />
      </div>

      <div>
        <label className="text-xs font-semibold text-gray-600 mb-1 block">Address</label>
        <textarea value={form.address} onChange={(e) => set('address', e.target.value)} rows={2} className={inputCls('address') + ' resize-none'} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-gray-600 mb-1 block">City</label>
          <input value={form.city} onChange={(e) => set('city', e.target.value)} className={inputCls('city')} />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-600 mb-1 block">State</label>
          <input value={form.state} onChange={(e) => set('state', e.target.value)} className={inputCls('state')} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-gray-600 mb-1 block">Customer Type</label>
          <input value={form.customerType} onChange={(e) => set('customerType', e.target.value)} placeholder="Dealer/Retailer/Direct" className={inputCls('customerType')} />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-600 mb-1 block">Status</label>
          <select value={form.status} onChange={(e) => set('status', e.target.value)} className={inputCls('status')}>
            {Object.values(STATUS).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-gray-600 mb-1 block">Next Follow-up Date</label>
        <input type="date" value={form.nextFollowUp || ''} onChange={(e) => set('nextFollowUp', e.target.value)} className={inputCls('nextFollowUp')} />
      </div>

      <div>
        <label className="text-xs font-semibold text-gray-600 mb-1 block">Notes</label>
        <textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={2} className={inputCls('notes') + ' resize-none'} />
      </div>

      <div className="flex gap-3 pt-2">
        <button onClick={() => navigate(-1)} className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm">Cancel</button>
        <button onClick={handleSubmit} disabled={saving} className="flex-[2] py-3 rounded-xl bg-primary text-white font-semibold text-sm disabled:opacity-60">
          {saving ? 'Saving…' : existing ? 'SAVE CHANGES' : 'ADD CUSTOMER'}
        </button>
      </div>
    </div>
  );
}
