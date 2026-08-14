import React, { useRef, useState } from 'react';
import Layout from '../components/Layout.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useApp } from '../context/AppContext.jsx';
import { downloadJSONBackup, downloadExcelExport, readJSONFile } from '../utils/exportUtils.js';
import { importAllData } from '../db/database.js';
import { formatDateDMY, toISODate } from '../utils/dateUtils.js';

export default function Settings() {
  const { userName, saveUserName, showToast, reloadAll, customers, activities, items } = useApp();
  const [nameInput, setNameInput] = useState(userName);
  const [editingName, setEditingName] = useState(false);
  const [pendingImportFile, setPendingImportFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const lastBackup = localStorage.getItem('crm_last_backup');

  const handleSaveName = () => {
    if (!nameInput.trim()) {
      showToast('Please enter your name', 'error');
      return;
    }
    saveUserName(nameInput.trim());
    setEditingName(false);
    showToast('Name updated');
  };

  const handleExportJSON = async () => {
    setBusy(true);
    try {
      await downloadJSONBackup();
      showToast('Backup downloaded');
    } catch (e) {
      showToast('Backup failed', 'error');
    }
    setBusy(false);
  };

  const handleExportExcel = async () => {
    setBusy(true);
    try {
      await downloadExcelExport();
      showToast('Excel file downloaded');
    } catch (e) {
      showToast('Excel export failed', 'error');
    }
    setBusy(false);
  };

  const handleFilePicked = (e) => {
    const file = e.target.files?.[0];
    if (file) setPendingImportFile(file);
    e.target.value = '';
  };

  const handleConfirmImport = async () => {
    setBusy(true);
    try {
      const data = await readJSONFile(pendingImportFile);
      await importAllData(data, 'merge');
      await reloadAll();
      showToast('Backup restored successfully.');
    } catch (e) {
      showToast(e.message || 'Invalid backup file', 'error');
    }
    setBusy(false);
    setPendingImportFile(null);
  };

  return (
    <Layout title="Settings">
      <div className="space-y-4">
        <Section title="User">
          {editingName ? (
            <div className="flex gap-2">
              <input value={nameInput} onChange={(e) => setNameInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-sm" placeholder="Your name" />
              <button onClick={handleSaveName} className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold">Save</button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">{userName || 'Not set'}</span>
              <button onClick={() => { setNameInput(userName); setEditingName(true); }} className="text-xs font-semibold text-primary">Change Name</button>
            </div>
          )}
        </Section>

        <Section title="Data Overview">
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Customers" value={customers.length} />
            <Stat label="Activities" value={activities.length} />
            <Stat label="Items" value={items.length} />
          </div>
        </Section>

        <div className="bg-overdue-bg text-overdue rounded-2xl p-3.5 text-xs font-medium flex items-start gap-2">
          <span>⚠️</span>
          <span>Your CRM data is stored only on this device. Export a backup regularly so you never lose it.</span>
        </div>

        <Section title="Backup & Restore">
          <p className="text-xs text-gray-500 mb-3">
            Last backup: <b className="text-gray-700">{lastBackup ? formatDateDMY(toISODate(lastBackup)) : 'Never'}</b>
          </p>
          <div className="space-y-2.5">
            <button onClick={handleExportJSON} disabled={busy} className="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-semibold disabled:opacity-60">
              📤 EXPORT BACKUP (JSON)
            </button>
            <button onClick={() => fileRef.current?.click()} disabled={busy} className="w-full py-2.5 rounded-xl border border-primary text-primary text-sm font-semibold disabled:opacity-60">
              📥 IMPORT BACKUP
            </button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleFilePicked} />
            <button onClick={handleExportExcel} disabled={busy} className="w-full py-2.5 rounded-xl bg-active text-white text-sm font-semibold disabled:opacity-60">
              📊 EXPORT TO EXCEL
            </button>
          </div>
        </Section>

        <Section title="About">
          <p className="text-sm font-bold text-gray-800">ANSHU SALES & ENGINEERING</p>
          <p className="text-xs text-gray-500">Shree Ganesh Wires — Offline CRM v1.0</p>
        </Section>
      </div>

      <ConfirmDialog
        open={!!pendingImportFile}
        title="Restore backup?"
        message="Importing backup may add/replace CRM data. Continue?"
        confirmLabel="Import"
        onCancel={() => setPendingImportFile(null)}
        onConfirm={handleConfirmImport}
      />
    </Layout>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-2xl shadow-card p-4">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">{title}</h3>
      {children}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="bg-surface rounded-xl py-3">
      <div className="text-lg font-extrabold text-primary">{value}</div>
      <div className="text-[10px] text-gray-500 font-semibold">{label}</div>
    </div>
  );
}
