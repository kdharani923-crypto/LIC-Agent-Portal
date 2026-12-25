/**
 * AgentPro – LIC Agent Management Portal
 * app.js: Core UI utilities, navigation, modals, toasts, theme, global search
 */

const AgentProApp = (function () {
  const modules = {};
  let activeSection = 'dashboard';
  let confirmCallback = null;

  /* ---------------- Formatting Helpers ---------------- */
  function formatCurrency(val) {
    const num = Number(val) || 0;
    return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    if (!name) return 'AP';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function statusBadge(status) {
    const s = String(status || '').toLowerCase();
    let cls = 'badge-neutral';
    if (['active', 'paid', 'approved', 'settled', 'renewed', 'converted', 'vip'].includes(s)) {
      cls = 'badge-success';
    } else if (['pending', 'upcoming', 'under review', 'follow-up', 'grace period', 'renewal due'].includes(s)) {
      cls = 'badge-warning';
    } else if (['overdue', 'lapsed', 'rejected', 'not interested'].includes(s)) {
      cls = 'badge-danger';
    } else if (['submitted', 'new', 'contacted', 'interested', 'matured'].includes(s)) {
      cls = 'badge-info';
    }
    return `<span class="badge ${cls}">${escapeHTML(status)}</span>`;
  }

  function exportToCSV(filename, headers, rows) {
    const escapeCell = (cell) => {
      const text = String(cell ?? '').replace(/"/g, '""');
      return `"${text}"`;
    };
    const csvLines = [
      headers.map(escapeCell).join(','),
      ...rows.map((row) => row.map(escapeCell).join(','))
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast('CSV Exported', `Downloaded ${filename}`, 'success');
  }

  /* ---------------- Toast Notifications ---------------- */
  function toast(title, message = '', type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const iconMap = {
      success: 'fa-circle-check',
      error: 'fa-circle-exclamation',
      warning: 'fa-triangle-exclamation',
      info: 'fa-circle-info'
    };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `
      <i class="fa-solid ${iconMap[type] || iconMap.info} toast-icon"></i>
      <div class="toast-content">
        <div class="toast-title">${escapeHTML(title)}</div>
        ${message ? `<div class="toast-msg">${escapeHTML(message)}</div>` : ''}
      </div>
      <button class="toast-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
    `;
    el.querySelector('.toast-close').addEventListener('click', () => el.remove());
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(16px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3600);
  }

  /* ---------------- Notifications Center ---------------- */
  function pushNotification(title, message, type = 'info', targetSection = 'dashboard') {
    const state = AgentProStorage.getState();
    state.notifications.unshift({
      id: 'NTF-' + Date.now(),
      type,
      title,
      message,
      time: 'Just now',
      read: false,
      targetSection
    });
    if (state.notifications.length > 25) state.notifications.length = 25;
    AgentProStorage.save();
    renderNotifications();
  }

  function renderNotifications() {
    const state = AgentProStorage.getState();
    const list = document.getElementById('notifList');
    const dot = document.getElementById('notifCount');
    if (!list || !dot) return;

    const unread = state.notifications.filter((n) => !n.read).length;
    dot.textContent = unread;
    dot.classList.toggle('hidden', unread === 0);

    if (!state.notifications.length) {
      list.innerHTML = `<div class="empty-state" style="padding:28px 16px;"><i class="fa-regular fa-bell-slash"></i><p>No notifications</p></div>`;
      return;
    }

    const iconMap = {
      danger: 'fa-circle-exclamation',
      warning: 'fa-clock',
      success: 'fa-circle-check',
      info: 'fa-bell'
    };

    list.innerHTML = state.notifications
      .map(
        (n) => `
      <div class="notif-item ${n.read ? '' : 'unread'}" data-notif-id="${escapeHTML(n.id)}" data-target="${escapeHTML(n.targetSection || 'dashboard')}">
        <div class="notif-icon-wrap ${escapeHTML(n.type)}">
          <i class="fa-solid ${iconMap[n.type] || 'fa-bell'}"></i>
        </div>
        <div class="notif-body">
          <div class="notif-title">${escapeHTML(n.title)}</div>
          <div class="notif-desc">${escapeHTML(n.message)}</div>
          <div class="notif-time">${escapeHTML(n.time)}</div>
        </div>
      </div>`
      )
      .join('');

    list.querySelectorAll('.notif-item').forEach((item) => {
      item.addEventListener('click', () => {
        const id = item.dataset.notifId;
        const target = item.dataset.target;
        const found = state.notifications.find((n) => n.id === id);
        if (found) found.read = true;
        AgentProStorage.save();
        renderNotifications();
        closeAllDropdowns();
        if (target) navigate(target);
      });
    });
  }

  /* ---------------- Modals & Confirm Dialog ---------------- */
  function openModal({ title, body, footer = '', size = '' }) {
    const backdrop = document.getElementById('appModalBackdrop');
    const modal = document.getElementById('appModal');
    document.getElementById('appModalTitle').innerHTML = title;
    document.getElementById('appModalBody').innerHTML = body;
    const footerEl = document.getElementById('appModalFooter');
    if (footer) {
      footerEl.innerHTML = footer;
      footerEl.classList.remove('hidden');
    } else {
      footerEl.innerHTML = '';
      footerEl.classList.add('hidden');
    }
    modal.className = 'modal' + (size ? ` modal-${size}` : '');
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const backdrop = document.getElementById('appModalBackdrop');
    if (backdrop) backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  function confirmAction({ title = 'Confirm Action', message, confirmText = 'Delete', confirmClass = 'btn-danger', onConfirm }) {
    confirmCallback = onConfirm;
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;
    const okBtn = document.getElementById('confirmOkBtn');
    okBtn.textContent = confirmText;
    okBtn.className = `btn ${confirmClass}`;
    document.getElementById('confirmModalBackdrop').classList.add('open');
  }

  function closeConfirm() {
    confirmCallback = null;
    document.getElementById('confirmModalBackdrop').classList.remove('open');
  }

  /* ---------------- Theme Management ---------------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const icon = document.getElementById('themeToggleIcon');
    if (icon) {
      icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
    const settingToggle = document.getElementById('settingDarkMode');
    if (settingToggle) settingToggle.checked = theme === 'dark';
  }

  function toggleTheme() {
    const state = AgentProStorage.getState();
    const next = state.settings.theme === 'dark' ? 'light' : 'dark';
    state.settings.theme = next;
    AgentProStorage.save();
    applyTheme(next);
    // Refresh charts so colors match theme
    if (activeSection === 'dashboard' && modules.dashboard?.render) modules.dashboard.render();
    if (activeSection === 'reports' && modules.reports?.render) modules.reports.render();
  }

  /* ---------------- Module Registration & Navigation ---------------- */
  function registerModule(name, mod) {
    modules[name] = mod;
  }

  function updateSidebarBadges() {
    const state = AgentProStorage.getState();
    const overdueCount = state.premiums.filter((p) => p.status === 'Overdue').length;
    const renewalDueCount = state.renewals.filter((r) => r.status === 'Upcoming' || r.status === 'Overdue').length;

    const premBadge = document.getElementById('badgePremiums');
    const renBadge = document.getElementById('badgeRenewals');
    if (premBadge) {
      premBadge.textContent = overdueCount;
      premBadge.classList.toggle('hidden', overdueCount === 0);
    }
    if (renBadge) {
      renBadge.textContent = renewalDueCount;
      renBadge.classList.toggle('hidden', renewalDueCount === 0);
    }
  }

  function navigate(section) {
    const targetSection = document.getElementById(`section-${section}`);
    if (!targetSection) return;

    activeSection = section;
    document.querySelectorAll('.page-section').forEach((s) => s.classList.remove('active'));
    targetSection.classList.add('active');

    document.querySelectorAll('.nav-item[data-section]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.section === section);
    });

    // Close mobile sidebar
    document.getElementById('appShell').classList.remove('mobile-sidebar-open');
    closeAllDropdowns();
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (modules[section] && typeof modules[section].render === 'function') {
      modules[section].render();
    }
    if (section === 'settings') renderSettings();
    updateSidebarBadges();
  }

  function refreshCurrentAndDashboard() {
    updateSidebarBadges();
    if (modules[activeSection] && typeof modules[activeSection].render === 'function') {
      modules[activeSection].render();
    }
  }

  /* ---------------- Dropdowns ---------------- */
  function closeAllDropdowns() {
    document.querySelectorAll('.dropdown-panel').forEach((d) => d.classList.remove('open'));
    const sr = document.getElementById('globalSearchResults');
    if (sr) sr.classList.remove('open');
  }

  /* ---------------- Global Search ---------------- */
  function handleGlobalSearch(query) {
    const box = document.getElementById('globalSearchResults');
    if (!box) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      box.classList.remove('open');
      box.innerHTML = '';
      return;
    }

    const state = AgentProStorage.getState();
    const results = [];

    state.clients.forEach((c) => {
      if (c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.includes(q)) {
        results.push({ type: 'Client', title: c.name, sub: `${c.id} • ${c.phone}`, section: 'clients', id: c.id });
      }
    });
    state.policies.forEach((p) => {
      if (p.id.toLowerCase().includes(q) || p.clientName.toLowerCase().includes(q) || p.type.toLowerCase().includes(q)) {
        results.push({ type: 'Policy', title: `${p.id} (${p.type})`, sub: `${p.clientName} • ${formatCurrency(p.premiumAmount)}`, section: 'policies', id: p.id });
      }
    });
    state.claims.forEach((c) => {
      if (c.id.toLowerCase().includes(q) || c.clientName.toLowerCase().includes(q) || c.policyId.toLowerCase().includes(q)) {
        results.push({ type: 'Claim', title: `${c.id} - ${c.clientName}`, sub: `${c.type} • ${c.status}`, section: 'claims', id: c.id });
      }
    });
    state.leads.forEach((l) => {
      if (l.name.toLowerCase().includes(q) || l.interest.toLowerCase().includes(q) || l.id.toLowerCase().includes(q)) {
        results.push({ type: 'Lead', title: l.name, sub: `${l.interest} • ${l.status}`, section: 'leads', id: l.id });
      }
    });

    if (!results.length) {
      box.innerHTML = `<div class="search-result-item"><span class="text-muted text-sm">No matching records found.</span></div>`;
    } else {
      box.innerHTML = results
        .slice(0, 8)
        .map(
          (r) => `
        <div class="search-result-item" data-section="${escapeHTML(r.section)}" data-id="${escapeHTML(r.id)}">
          <span class="search-result-type">${escapeHTML(r.type)}</span>
          <div style="min-width:0;flex:1;">
            <div class="cell-primary text-sm truncate">${escapeHTML(r.title)}</div>
            <div class="cell-sub truncate">${escapeHTML(r.sub)}</div>
          </div>
        </div>`
        )
        .join('');
    }
    box.classList.add('open');

    box.querySelectorAll('.search-result-item[data-section]').forEach((item) => {
      item.addEventListener('click', () => {
        const sec = item.dataset.section;
        const id = item.dataset.id;
        box.classList.remove('open');
        document.getElementById('globalSearchInput').value = '';
        navigate(sec);
        if (sec === 'clients' && modules.clients?.viewClient) modules.clients.viewClient(id);
        if (sec === 'policies' && modules.policies?.viewPolicy) modules.policies.viewPolicy(id);
        if (sec === 'claims' && modules.claims?.viewClaim) modules.claims.viewClaim(id);
      });
    });
  }

  /* ---------------- Settings Section ---------------- */
  function renderSettings() {
    const state = AgentProStorage.getState();
    const s = state.settings;
    document.getElementById('setAgentName').value = s.agentName || '';
    document.getElementById('setAgentCode').value = s.agentCode || '';
    document.getElementById('setBranch').value = s.branch || '';
    document.getElementById('setEmail').value = s.email || '';
    document.getElementById('setPhone').value = s.phone || '';
    document.getElementById('setMonthlyTarget').value = s.monthlyTarget || 350000;

    document.getElementById('setRateY1').value = s.commissionRates.year1;
    document.getElementById('setRateY2').value = s.commissionRates.year2;
    document.getElementById('setRateY35').value = s.commissionRates.year3to5;
    document.getElementById('setRateRenewal').value = s.commissionRates.renewal;

    document.getElementById('settingDarkMode').checked = s.theme === 'dark';
    document.getElementById('settingEmailAlerts').checked = !!s.emailAlerts;
    document.getElementById('settingRenewalAlerts').checked = !!s.renewalAlerts;
    document.getElementById('settingPremiumAlerts').checked = !!s.premiumAlerts;
  }

  function bindSettingsEvents() {
    const profileForm = document.getElementById('settingsProfileForm');
    if (profileForm) {
      profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const state = AgentProStorage.getState();
        state.settings.agentName = document.getElementById('setAgentName').value.trim();
        state.settings.agentCode = document.getElementById('setAgentCode').value.trim();
        state.settings.branch = document.getElementById('setBranch').value.trim();
        state.settings.email = document.getElementById('setEmail').value.trim();
        state.settings.phone = document.getElementById('setPhone').value.trim();
        state.settings.monthlyTarget = Number(document.getElementById('setMonthlyTarget').value) || 350000;
        AgentProStorage.save();
        updateProfileUI();
        toast('Profile Updated', 'Your agent settings have been saved locally.', 'success');
      });
    }

    const rateForm = document.getElementById('settingsRatesForm');
    if (rateForm) {
      rateForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const state = AgentProStorage.getState();
        state.settings.commissionRates = {
          year1: Number(document.getElementById('setRateY1').value) || 0,
          year2: Number(document.getElementById('setRateY2').value) || 0,
          year3to5: Number(document.getElementById('setRateY35').value) || 0,
          renewal: Number(document.getElementById('setRateRenewal').value) || 0
        };
        AgentProStorage.save();
        toast('Commission Rates Saved', 'Configurable sample rates updated.', 'success');
      });
    }

    const darkToggle = document.getElementById('settingDarkMode');
    if (darkToggle) {
      darkToggle.addEventListener('change', () => {
        const state = AgentProStorage.getState();
        state.settings.theme = darkToggle.checked ? 'dark' : 'light';
        AgentProStorage.save();
        applyTheme(state.settings.theme);
      });
    }

    ['settingEmailAlerts', 'settingRenewalAlerts', 'settingPremiumAlerts'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', () => {
          const state = AgentProStorage.getState();
          state.settings.emailAlerts = document.getElementById('settingEmailAlerts').checked;
          state.settings.renewalAlerts = document.getElementById('settingRenewalAlerts').checked;
          state.settings.premiumAlerts = document.getElementById('settingPremiumAlerts').checked;
          AgentProStorage.save();
          toast('Preferences Saved', 'Notification settings updated.', 'info');
        });
      }
    });

    const backupBtn = document.getElementById('exportBackupBtn');
    if (backupBtn) {
      backupBtn.addEventListener('click', () => {
        const blob = new Blob([AgentProStorage.exportJSON()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `agentpro-backup-${todayISO()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        toast('Backup Downloaded', 'All Local Storage data exported as JSON.', 'success');
      });
    }

    const resetBtn = document.getElementById('resetDemoDataBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        confirmAction({
          title: 'Reset Demo Data',
          message: 'This will restore all clients, policies, payments, commissions, renewals, claims, and leads back to the default sample records.',
          confirmText: 'Reset Everything',
          confirmClass: 'btn-danger',
          onConfirm: () => {
            AgentProStorage.resetAll();
            applyTheme(AgentProStorage.getState().settings.theme);
            renderNotifications();
            updateProfileUI();
            renderSettings();
            updateSidebarBadges();
            toast('Demo Data Restored', 'Portal reset to initial fictional records.', 'success');
            navigate('dashboard');
          }
        });
      });
    }
  }

  /* ---------------- Profile & Role UI ---------------- */
  function updateProfileUI() {
    const session = AgentProStorage.ensureDemoSession();
    const state = AgentProStorage.getState();
    const displayName = session.name || state.settings.agentName;
    const role = session.role || 'Agent';

    const nameEl = document.getElementById('topbarProfileName');
    const roleEl = document.getElementById('topbarProfileRole');
    const avatarEl = document.getElementById('topbarProfileAvatar');
    const roleBanner = document.getElementById('roleDemoText');
    const switcher = document.getElementById('demoRoleSwitcher');

    if (nameEl) nameEl.textContent = displayName;
    if (roleEl) roleEl.textContent = role;
    if (avatarEl) avatarEl.textContent = getInitials(displayName);
    if (roleBanner) {
      const desc = {
        Agent: 'Agent View: Manage assigned clients, policies, renewals, claims, and leads.',
        Manager: 'Manager View: Full agency analytics, reports, renewals, and team oversight (demo).',
        Admin: 'Admin View: Full portal configuration, commission rate rules, and data management (demo).'
      };
      roleBanner.textContent = desc[role] || desc.Agent;
    }
    if (switcher) switcher.value = role;
  }

  function logout() {
    confirmAction({
      title: 'Sign Out',
      message: 'Are you sure you want to log out of AgentPro?',
      confirmText: 'Logout',
      confirmClass: 'btn-danger',
      onConfirm: () => {
        AgentProStorage.clearSession();
        window.location.href = 'login.html';
      }
    });
  }

  /* ---------------- Initialization ---------------- */
  function init() {
    const state = AgentProStorage.getState();
    AgentProStorage.ensureDemoSession();
    applyTheme(state.settings.theme || 'light');
    updateProfileUI();
    renderNotifications();
    updateSidebarBadges();

    // Sidebar navigation
    document.querySelectorAll('.nav-item[data-section]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.section));
    });

    // Sidebar collapse / mobile drawer
    const shell = document.getElementById('appShell');
    document.getElementById('sidebarToggleBtn')?.addEventListener('click', () => {
      if (window.innerWidth <= 960) {
        shell.classList.toggle('mobile-sidebar-open');
      } else {
        shell.classList.toggle('sidebar-collapsed');
      }
    });
    document.getElementById('sidebarOverlay')?.addEventListener('click', () => {
      shell.classList.remove('mobile-sidebar-open');
    });

    // Theme toggle
    document.getElementById('themeToggleBtn')?.addEventListener('click', toggleTheme);

    // Notifications dropdown
    document.getElementById('notifToggleBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const panel = document.getElementById('notifDropdown');
      const wasOpen = panel.classList.contains('open');
      closeAllDropdowns();
      if (!wasOpen) panel.classList.add('open');
    });

    document.getElementById('markAllReadBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const st = AgentProStorage.getState();
      st.notifications.forEach((n) => (n.read = true));
      AgentProStorage.save();
      renderNotifications();
      toast('Notifications Cleared', 'All alerts marked as read.', 'info');
    });

    // Profile dropdown
    document.getElementById('profileToggleBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const panel = document.getElementById('profileDropdown');
      const wasOpen = panel.classList.contains('open');
      closeAllDropdowns();
      if (!wasOpen) panel.classList.add('open');
    });

    // Demo Role switcher in banner
    document.getElementById('demoRoleSwitcher')?.addEventListener('change', (e) => {
      const nextRole = e.target.value;
      const session = AgentProStorage.getSession() || {};
      session.role = nextRole;
      AgentProStorage.setSession(session);
      updateProfileUI();
      toast('Role Switched (Demo)', `Now previewing as ${nextRole}.`, 'info');
    });

    // Logout buttons
    document.getElementById('sidebarLogoutBtn')?.addEventListener('click', logout);
    document.getElementById('profileLogoutBtn')?.addEventListener('click', logout);

    // Profile menu shortcuts
    document.getElementById('profileSettingsBtn')?.addEventListener('click', () => navigate('settings'));
    document.getElementById('profileReportsBtn')?.addEventListener('click', () => navigate('reports'));

    // Global search
    const globalInput = document.getElementById('globalSearchInput');
    if (globalInput) {
      globalInput.addEventListener('input', (e) => handleGlobalSearch(e.target.value));
      globalInput.addEventListener('focus', (e) => {
        if (e.target.value.trim()) handleGlobalSearch(e.target.value);
      });
    }

    // Close dropdowns on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.dropdown-wrap') && !e.target.closest('.global-search')) {
        closeAllDropdowns();
      }
    });

    // Modal close events
    document.getElementById('appModalClose')?.addEventListener('click', closeModal);
    document.getElementById('appModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'appModalBackdrop') closeModal();
    });

    // Confirm modal events
    document.getElementById('confirmCancelBtn')?.addEventListener('click', closeConfirm);
    document.getElementById('confirmCloseBtn')?.addEventListener('click', closeConfirm);
    document.getElementById('confirmOkBtn')?.addEventListener('click', () => {
      const cb = confirmCallback;
      closeConfirm();
      if (typeof cb === 'function') cb();
    });

    // Escape key closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closeConfirm();
        closeAllDropdowns();
      }
    });

    bindSettingsEvents();
    navigate('dashboard');
  }

  return {
    init,
    registerModule,
    navigate,
    refreshCurrentAndDashboard,
    formatCurrency,
    formatDate,
    todayISO,
    escapeHTML,
    getInitials,
    statusBadge,
    exportToCSV,
    toast,
    pushNotification,
    renderNotifications,
    openModal,
    closeModal,
    confirmAction,
    updateSidebarBadges,
    updateProfileUI
  };
})();
