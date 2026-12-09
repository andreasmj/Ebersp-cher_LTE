import kv from 'expo-sqlite/kv-store';

/** Lokal lagring på telefonen (SQLite). Ingenting forlater enheten. */
export const storage = {
  getItem: (k: string) => kv.getItemSync(k),
  setItem: (k: string, v: string) => kv.setItemSync(k, v),
  removeItem: (k: string) => {
    kv.removeItemSync(k);
  },
};
