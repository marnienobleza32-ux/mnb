/**
 * Local-first persistence (browser localStorage). All data stays on this device.
 * Keys:
 *   acs:products  — saved Product Identity Profiles (Product History)
 *   acs:projects  — saved projects (full snapshots)
 *   acs:history   — creative rotation history (recently used concepts)
 *   acs:draft     — current in-progress workspace
 */

const PREFIX = 'acs:v1:';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const storage = {
  getProducts: () => read('products', []),
  setProducts: (value) => write('products', value.slice(0, 50)),

  getProjects: () => read('projects', []),
  setProjects: (value) => write('projects', value.slice(0, 40)),

  getHistory: () => read('history', []),
  setHistory: (value) => write('history', value.slice(0, 200)),

  getDraft: () => read('draft', null),
  setDraft: (value) => write('draft', value),
  clearDraft: () => {
    try {
      localStorage.removeItem(PREFIX + 'draft');
    } catch {
      /* ignore */
    }
  }
};

export function loadStore(key, fallback) {
  return read(key, fallback);
}

export function saveStore(key, value) {
  return write(key, value);
}

export function newId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
