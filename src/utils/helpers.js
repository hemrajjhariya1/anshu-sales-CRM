export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function cleanMobile(mobile) {
  return (mobile || '').replace(/[^\d+]/g, '');
}

export function telLink(mobile) {
  return `tel:${cleanMobile(mobile)}`;
}

export function whatsappLink(mobile, message = '') {
  let num = cleanMobile(mobile).replace(/^\+/, '').replace(/^0/, '');
  if (num.length === 10) num = '91' + num; // default India country code
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${num}${text}`;
}

export const STATUS = {
  ACTIVE: 'ACTIVE',
  FOLLOW_UP: 'FOLLOW_UP',
  INACTIVE: 'INACTIVE'
};

export const STATUS_LABEL = {
  ACTIVE: 'Active',
  FOLLOW_UP: 'Follow-up',
  INACTIVE: 'Inactive'
};

export const STATUS_COLORS = {
  ACTIVE: { bg: 'bg-active-bg', text: 'text-active', dot: 'bg-active' },
  FOLLOW_UP: { bg: 'bg-followup-bg', text: 'text-followup', dot: 'bg-followup' },
  INACTIVE: { bg: 'bg-overdue-bg', text: 'text-overdue', dot: 'bg-overdue' }
};

export const ACTIVITY_TYPE = {
  CALL: 'CALL',
  WHATSAPP: 'WHATSAPP',
  NOTE: 'NOTE',
  FOLLOWUP_SCHEDULED: 'FOLLOWUP_SCHEDULED',
  CUSTOMER_CREATED: 'CUSTOMER_CREATED'
};

export function currency(amount) {
  const n = Number(amount) || 0;
  return `₹${n.toLocaleString('en-IN')}`;
}
