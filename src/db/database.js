// Lightweight promise-based IndexedDB layer. No external dependency required.

const DB_NAME = 'anshu_crm_db';
const DB_VERSION = 1;

export const STORES = {
  customers: 'customers',
  activities: 'activities', // calls, whatsapp, notes, followup-scheduled events
  items: 'items' // products/orders per customer
};

let dbPromise = null;

export function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORES.customers)) {
        const store = db.createObjectStore(STORES.customers, { keyPath: 'id' });
        store.createIndex('name', 'name', { unique: false });
        store.createIndex('status', 'status', { unique: false });
        store.createIndex('nextFollowUp', 'nextFollowUp', { unique: false });
        store.createIndex('mobile', 'mobile', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.activities)) {
        const store = db.createObjectStore(STORES.activities, { keyPath: 'id' });
        store.createIndex('customerId', 'customerId', { unique: false });
        store.createIndex('date', 'date', { unique: false });
        store.createIndex('type', 'type', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.items)) {
        const store = db.createObjectStore(STORES.items, { keyPath: 'id' });
        store.createIndex('customerId', 'customerId', { unique: false });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function tx(storeName, mode) {
  const db = await openDB();
  return db.transaction(storeName, mode).objectStore(storeName);
}

function reqToPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getAll(storeName) {
  const store = await tx(storeName, 'readonly');
  return reqToPromise(store.getAll());
}

export async function getById(storeName, id) {
  const store = await tx(storeName, 'readonly');
  return reqToPromise(store.get(id));
}

export async function put(storeName, value) {
  const store = await tx(storeName, 'readwrite');
  return reqToPromise(store.put(value));
}

export async function remove(storeName, id) {
  const store = await tx(storeName, 'readwrite');
  return reqToPromise(store.delete(id));
}

export async function getByIndex(storeName, indexName, value) {
  const store = await tx(storeName, 'readonly');
  const index = store.index(indexName);
  return reqToPromise(index.getAll(value));
}

export async function clearStore(storeName) {
  const store = await tx(storeName, 'readwrite');
  return reqToPromise(store.clear());
}

export async function bulkPut(storeName, values) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const t = db.transaction(storeName, 'readwrite');
    const store = t.objectStore(storeName);
    values.forEach((v) => store.put(v));
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}

export async function exportAllData() {
  const [customers, activities, items] = await Promise.all([
    getAll(STORES.customers),
    getAll(STORES.activities),
    getAll(STORES.items)
  ]);
  return {
    meta: {
      app: 'Anshu Sales & Engineering CRM',
      exportedAt: new Date().toISOString(),
      version: DB_VERSION
    },
    customers,
    activities,
    items,
    settings: {
      userName: localStorage.getItem('crm_user_name') || '',
      lastBackupDate: new Date().toISOString()
    }
  };
}

export async function importAllData(data, mode = 'merge') {
  if (!data || !Array.isArray(data.customers)) {
    throw new Error('Invalid backup file: missing customers array');
  }
  if (mode === 'replace') {
    await clearStore(STORES.customers);
    await clearStore(STORES.activities);
    await clearStore(STORES.items);
  }
  if (Array.isArray(data.customers)) await bulkPut(STORES.customers, data.customers);
  if (Array.isArray(data.activities)) await bulkPut(STORES.activities, data.activities);
  if (Array.isArray(data.items)) await bulkPut(STORES.items, data.items);
  if (data.settings && data.settings.userName) {
    localStorage.setItem('crm_user_name', data.settings.userName);
  }
  return true;
}
