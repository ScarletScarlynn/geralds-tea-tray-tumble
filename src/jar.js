'use strict';

export function createJarStore(storage) {
  const STORAGE_KEY = 'gerald-jar-entries';
  const today = () => new Date().toDateString();

  function load() {
    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const data = JSON.parse(raw);
      if (data.date !== today()) {
        storage.removeItem(STORAGE_KEY);
        return [];
      }
      return data.entries || [];
    } catch {
      return [];
    }
  }

  function save(entries) {
    storage.setItem(STORAGE_KEY, JSON.stringify({ date: today(), entries }));
  }

  return {
    load,
    add({ type, text }) {
      const entries = load();
      entries.push({ type, text });
      if (entries.length > 20) entries.shift();
      save(entries);
      return entries;
    },
    clear() {
      if (typeof storage.clear === 'function') {
        storage.clear();
      } else {
        storage.removeItem(STORAGE_KEY);
        if (storage.getItem(STORAGE_KEY) !== null) {
          storage.setItem(STORAGE_KEY, null);
        }
      }
    }
  };
}
