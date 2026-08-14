import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as db from '../db/database.js';
import { STORES } from '../db/database.js';
import { generateId, STATUS, ACTIVITY_TYPE } from '../utils/helpers.js';
import { todayISO, nowTime24 } from '../utils/dateUtils.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [customers, setCustomers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [userName, setUserName] = useState(localStorage.getItem('crm_user_name') || '');

  const reloadAll = useCallback(async () => {
    setLoading(true);
    const [c, a, i] = await Promise.all([
      db.getAll(STORES.customers),
      db.getAll(STORES.activities),
      db.getAll(STORES.items)
    ]);
    setCustomers(c.sort((x, y) => (y.createdDate || '').localeCompare(x.createdDate || '')));
    setActivities(a.sort((x, y) => (y.date + (y.time || '')).localeCompare(x.date + (x.time || ''))));
    setItems(i);
    setLoading(false);
  }, []);

  useEffect(() => {
    reloadAll();
  }, [reloadAll]);

  const showToast = useCallback((message, type = 'success') => {
    const id = generateId('toast');
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);

  const saveUserName = useCallback((name) => {
    localStorage.setItem('crm_user_name', name);
    setUserName(name);
  }, []);

  // ---- Customer CRUD ----
  const addCustomer = useCallback(async (data) => {
    const now = todayISO();
    const customer = {
      id: generateId('cust'),
      status: STATUS.ACTIVE,
      createdDate: now,
      lastCallDate: null,
      nextFollowUp: data.nextFollowUp || null,
      ...data
    };
    await db.put(STORES.customers, customer);
    await db.put(STORES.activities, {
      id: generateId('act'),
      customerId: customer.id,
      type: ACTIVITY_TYPE.CUSTOMER_CREATED,
      date: now,
      time: nowTime24(),
      note: 'Customer added to CRM.'
    });
    await reloadAll();
    return customer;
  }, [reloadAll]);

  const updateCustomer = useCallback(async (id, data) => {
    const existing = await db.getById(STORES.customers, id);
    const updated = { ...existing, ...data, id };
    await db.put(STORES.customers, updated);
    await reloadAll();
    return updated;
  }, [reloadAll]);

  const deleteCustomer = useCallback(async (id) => {
    const custActivities = await db.getByIndex(STORES.activities, 'customerId', id);
    const custItems = await db.getByIndex(STORES.items, 'customerId', id);
    await Promise.all(custActivities.map((a) => db.remove(STORES.activities, a.id)));
    await Promise.all(custItems.map((it) => db.remove(STORES.items, it.id)));
    await db.remove(STORES.customers, id);
    await reloadAll();
  }, [reloadAll]);

  // ---- Activities ----
  const addActivity = useCallback(async (activity) => {
    const record = { id: generateId('act'), ...activity };
    await db.put(STORES.activities, record);
    await reloadAll();
    return record;
  }, [reloadAll]);

  // Logs a call/whatsapp/note and updates the customer record accordingly.
  const logInteraction = useCallback(async ({
    customerId, type, note, date, time, nextFollowUp
  }) => {
    await db.put(STORES.activities, {
      id: generateId('act'),
      customerId,
      type,
      date: date || todayISO(),
      time: time || nowTime24(),
      note: note || '',
      nextFollowUp: nextFollowUp || null
    });

    const customer = await db.getById(STORES.customers, customerId);
    if (customer) {
      const patch = {};
      if (type === ACTIVITY_TYPE.CALL) patch.lastCallDate = date || todayISO();
      if (nextFollowUp) {
        patch.nextFollowUp = nextFollowUp;
        patch.status = STATUS.FOLLOW_UP;
        await db.put(STORES.activities, {
          id: generateId('act'),
          customerId,
          type: ACTIVITY_TYPE.FOLLOWUP_SCHEDULED,
          date: date || todayISO(),
          time: time || nowTime24(),
          note: `Follow-up scheduled for ${nextFollowUp}.`,
          nextFollowUp
        });
      }
      await db.put(STORES.customers, { ...customer, ...patch });
    }
    await reloadAll();
  }, [reloadAll]);

  // ---- Items ----
  const addItem = useCallback(async (item) => {
    const record = { id: generateId('item'), orderDate: todayISO(), status: 'PENDING', ...item };
    await db.put(STORES.items, record);
    await reloadAll();
    return record;
  }, [reloadAll]);

  const updateItem = useCallback(async (id, data) => {
    const existing = await db.getById(STORES.items, id);
    await db.put(STORES.items, { ...existing, ...data, id });
    await reloadAll();
  }, [reloadAll]);

  const deleteItem = useCallback(async (id) => {
    await db.remove(STORES.items, id);
    await reloadAll();
  }, [reloadAll]);

  const getCustomerActivities = useCallback(
    (customerId) => activities.filter((a) => a.customerId === customerId),
    [activities]
  );

  const getCustomerItems = useCallback(
    (customerId) => items.filter((it) => it.customerId === customerId),
    [items]
  );

  const value = {
    customers, activities, items, loading, toasts, userName,
    reloadAll, showToast, saveUserName,
    addCustomer, updateCustomer, deleteCustomer,
    addActivity, logInteraction,
    addItem, updateItem, deleteItem,
    getCustomerActivities, getCustomerItems
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
