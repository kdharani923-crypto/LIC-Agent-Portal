/**
 * AgentPro – LIC Agent Management Portal
 * storage.js: Local Storage persistence layer with safe JSON handling
 */

const AgentProStorage = (function () {
  const STORAGE_KEY = 'agentpro_lic_portal_v1';
  const AUTH_KEY = 'agentpro_auth_session_v1';

  let stateCache = null;

  function load() {
    if (stateCache) return stateCache;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Ensure all required top-level keys exist
        const defaults = AgentProData.getDefaultState();
        stateCache = {
          ...defaults,
          ...parsed,
          settings: {
            ...defaults.settings,
            ...(parsed.settings || {}),
            commissionRates: {
              ...defaults.settings.commissionRates,
              ...((parsed.settings && parsed.settings.commissionRates) || {})
            }
          }
        };
        return stateCache;
      }
    } catch (err) {
      console.warn('AgentPro: Failed to parse Local Storage, seeding defaults.', err);
    }
    stateCache = AgentProData.getDefaultState();
    save(stateCache);
    return stateCache;
  }

  function save(nextState) {
    if (nextState) stateCache = nextState;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateCache));
      return true;
    } catch (err) {
      console.error('AgentPro: Local Storage save failed (quota exceeded?).', err);
      return false;
    }
  }

  function getState() {
    return load();
  }

  function resetAll() {
    stateCache = AgentProData.getDefaultState();
    save(stateCache);
    return stateCache;
  }

  function exportJSON() {
    return JSON.stringify(load(), null, 2);
  }

  function generateId(prefix, collection) {
    let maxNum = 1000;
    const list = collection || [];
    list.forEach((item) => {
      if (!item || !item.id) return;
      const parts = String(item.id).match(/(\d+)$/);
      if (parts) {
        const n = parseInt(parts[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    return `${prefix}-${maxNum + 1}`;
  }

  // Simulated authentication session helpers
  function getSession() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSession(user) {
    const session = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      code: user.code || 'LIC-DEMO-8421',
      loginAt: new Date().toISOString()
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    return session;
  }

  function clearSession() {
    localStorage.removeItem(AUTH_KEY);
  }

  function ensureDemoSession() {
    let session = getSession();
    if (!session) {
      const state = load();
      session = setSession(state.users[0]);
    }
    return session;
  }

  return {
    STORAGE_KEY,
    AUTH_KEY,
    getState,
    save,
    resetAll,
    exportJSON,
    generateId,
    getSession,
    setSession,
    clearSession,
    ensureDemoSession
  };
})();
