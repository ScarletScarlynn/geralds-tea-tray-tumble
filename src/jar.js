export function createJarStore(storage) {
  const KEY = 'gerald-joint-jar-v1';
  return {
    load() {
      const raw = storage.getItem(KEY);
      if (!raw) return [];
      try {
        const data = JSON.parse(raw);
        const today = new Date().toDateString();
        if (data.date !== today) return [];
        return data.entries || [];
      } catch {
        return [];
      }
    },
    save(entries) {
      const today = new Date().toDateString();
      storage.setItem(KEY, JSON.stringify({ date: today, entries }));
    },
    add(entry) {
      const entries = this.load();
      entries.push({ ...entry, timestamp: Date.now() });
      this.save(entries);
      return entries;
    },
    clear() {
      storage.removeItem(KEY);
    }
  };
}
