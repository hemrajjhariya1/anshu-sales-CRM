import * as XLSX from 'xlsx';
import { exportAllData } from '../db/database.js';
import { formatDateDMY } from './dateUtils.js';
import { ACTIVITY_TYPE } from './helpers.js';

export async function downloadJSONBackup() {
  const data = await exportAllData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `CRM_BACKUP_${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  localStorage.setItem('crm_last_backup', new Date().toISOString());
  return dateStr;
}

export async function downloadExcelExport() {
  const data = await exportAllData();
  const { customers, activities, items } = data;
  const customerNameById = Object.fromEntries(customers.map((c) => [c.id, c.name]));

  const customersSheet = customers.map((c, i) => ({
    'S.No.': i + 1,
    'Customer Name': c.name,
    'Company': c.company || '',
    'Mobile': c.mobile || '',
    'WhatsApp': c.whatsapp || '',
    'Address': c.address || '',
    'City': c.city || '',
    'State': c.state || '',
    'Status': c.status,
    'Created Date': formatDateDMY(c.createdDate),
    'Last Call': formatDateDMY(c.lastCallDate),
    'Next Follow-up': formatDateDMY(c.nextFollowUp)
  }));

  const callHistorySheet = activities
    .filter((a) => a.type === ACTIVITY_TYPE.CALL)
    .map((a) => ({
      'Customer Name': customerNameById[a.customerId] || '',
      'Date': formatDateDMY(a.date),
      'Time': a.time || '',
      'Call Note': a.note || '',
      'Next Follow-up': formatDateDMY(a.nextFollowUp)
    }));

  const whatsappHistorySheet = activities
    .filter((a) => a.type === ACTIVITY_TYPE.WHATSAPP)
    .map((a) => ({
      'Customer Name': customerNameById[a.customerId] || '',
      'Date': formatDateDMY(a.date),
      'Time': a.time || '',
      'WhatsApp Note': a.note || ''
    }));

  const itemsSheet = items.map((it) => ({
    'Customer Name': customerNameById[it.customerId] || '',
    'Item': it.itemName,
    'Description': it.description || '',
    'Quantity': it.quantity,
    'Unit': it.unit,
    'Rate': it.rate,
    'Amount': it.amount,
    'Order Date': formatDateDMY(it.orderDate),
    'Status': it.status
  }));

  const followUpsSheet = customers.map((c) => ({
    'Customer Name': c.name,
    'Follow-up Date': formatDateDMY(c.nextFollowUp),
    'Last Call': formatDateDMY(c.lastCallDate),
    'Status': c.status,
    'Note': ''
  }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(customersSheet), 'Customers');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(callHistorySheet), 'Call History');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(whatsappHistorySheet), 'WhatsApp History');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(itemsSheet), 'Items-Orders');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(followUpsSheet), 'Follow-ups');

  const dateStr = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `CRM_EXPORT_${dateStr}.xlsx`);
}

export function readJSONFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(reader.result));
      } catch (e) {
        reject(new Error('Invalid JSON file'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsText(file);
  });
}
