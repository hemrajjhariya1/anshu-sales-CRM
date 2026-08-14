// All dates are stored internally as 'YYYY-MM-DD' (machine sortable) and
// displayed as DD/MM/YYYY (Indian format) throughout the UI.

export function todayISO() {
  return toISODate(new Date());
}

export function toISODate(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(isoDate, days) {
  const d = new Date(isoDate + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function formatDateDMY(isoDate) {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

export function formatTime12h(time24) {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${mStr} ${ampm}`;
}

export function formatDateTimeDisplay(isoDate, time24) {
  return `${formatDateDMY(isoDate)}${time24 ? ' – ' + formatTime12h(time24) : ''}`;
}

export function nowTime24() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// Returns: 'overdue' | 'today' | 'tomorrow' | 'this_week' | 'upcoming' | 'none'
export function followUpBucket(nextFollowUp) {
  if (!nextFollowUp) return 'none';
  const today = todayISO();
  const tomorrow = addDays(today, 1);
  const weekEnd = endOfWeekISO();

  if (nextFollowUp < today) return 'overdue';
  if (nextFollowUp === today) return 'today';
  if (nextFollowUp === tomorrow) return 'tomorrow';
  if (nextFollowUp > today && nextFollowUp <= weekEnd) return 'this_week';
  return 'upcoming';
}

export function endOfWeekISO() {
  const d = new Date();
  const day = d.getDay(); // 0 = Sunday
  const diffToSunday = 6 - day; // days left till Saturday (week end), Sun=0..Sat=6
  const end = new Date(d);
  end.setDate(d.getDate() + diffToSunday);
  return toISODate(end);
}

export function daysOverdue(nextFollowUp) {
  const today = new Date(todayISO() + 'T00:00:00');
  const target = new Date(nextFollowUp + 'T00:00:00');
  const diff = Math.round((today - target) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

export function isInRange(isoDate, from, to) {
  if (!isoDate) return false;
  return isoDate >= from && isoDate <= to;
}

export function startOfWeekISO() {
  const d = new Date();
  const day = d.getDay();
  const start = new Date(d);
  start.setDate(d.getDate() - day);
  return toISODate(start);
}

export function startOfNextWeekISO() {
  return addDays(endOfWeekISO(), 1);
}

export function endOfNextWeekISO() {
  return addDays(endOfWeekISO(), 7);
}

export function yesterdayISO() {
  return addDays(todayISO(), -1);
}
