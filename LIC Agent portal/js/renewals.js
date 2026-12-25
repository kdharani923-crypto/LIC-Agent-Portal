/**
 * AgentPro – LIC Agent Management Portal
 * renewals.js: Renewal tracking, status updates, and simulated email reminders
 */

(function () {
  function getFilteredRenewals() {
    const state = AgentProStorage.getState();
    const q = (document.getElementById('renewalSearchInput')?.value || '').trim().toLowerCase();
    const status = document.getElementById('renewalFilterStatus')?.value || '';

    return state.renewals.filter((r) => {
      const matchQ =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.policyId.toLowerCase().includes(q) ||
        r.clientName.toLowerCase().includes(q);
      const matchStatus = !status || r.status === status;
      return matchQ && matchStatus;
    });
  }

  function renderSummary(state) {
    const upcoming = state.renewals.filter((r) => r.status === 'Upcoming').length;
    const overdue = state.renewals.filter((r) => r.status === 'Overdue').length;
    const renewed = state.renewals.filter((r) => r.status === 'Renewed').length;
    const dueValue = state.renewals
      .filter((r) => r.status !== 'Renewed')
      .reduce((s, r) => s + Number(r.amount || 0), 0);

    document.getElementById('renewalSummaryKpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-content"><div class="kpi-label">Upcoming Renewals</div><div class="kpi-value">${upcoming}</div></div>
        <div class="kpi-icon amber"><i class="fa-solid fa-calendar-day"></i></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-content"><div class="kpi-label">Overdue Renewals</div><div class="kpi-value">${overdue}</div></div>
        <div class="kpi-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-content"><div class="kpi-label">Renewed Policies</div><div class="kpi-value">${renewed}</div></div>
        <div class="kpi-icon green"><i class="fa-solid fa-circle-check"></i></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-content"><div class="kpi-label">Value Pending</div><div class="kpi-value">${AgentProApp.formatCurrency(dueValue)}</div></div>
        <div class="kpi-icon blue"><i class="fa-solid fa-indian-rupee-sign"></i></div>
      </div>
    `;
  }

  function render() {
    const state = AgentProStorage.getState();
    renderSummary(state);
    const list = getFilteredRenewals();
    const tbody = document.getElementById('renewalsTableBody');
    const countLabel = document.getElementById('renewalCountLabel');
    if (countLabel) countLabel.textContent = `${list.length} renewal${list.length !== 1 ? 's' : ''}`;

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><i class="fa-solid fa-rotate"></i><h4>No renewals found</h4><p>Adjust your search or schedule a new renewal.</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map(
        (r) => `
      <tr>
        <td class="mono font-semibold">${AgentProApp.escapeHTML(r.id)}</td>
        <td>
          <div class="cell-primary">${AgentProApp.escapeHTML(r.clientName)}</div>
          <div class="cell-sub mono">${AgentProApp.escapeHTML(r.policyId)}</div>
        </td>
        <td class="text-sm font-medium">${AgentProApp.formatDate(r.dueDate)}</td>
        <td class="mono font-semibold">${AgentProApp.formatCurrency(r.amount)}</td>
        <td class="text-sm text-muted">${r.lastReminder ? AgentProApp.formatDate(r.lastReminder) : 'Never'}</td>
        <td>${AgentProApp.statusBadge(r.status)}</td>
        <td class="text-right">
          <div class="table-actions">
            <button class="btn-icon" title="Send Simulated Email Reminder" data-action="remind" data-id="${AgentProApp.escapeHTML(r.id)}"><i class="fa-solid fa-paper-plane"></i></button>
            ${r.status !== 'Renewed' ? `<button class="btn-icon success" title="Mark Renewed" data-action="renewed" data-id="${AgentProApp.escapeHTML(r.id)}"><i class="fa-solid fa-check"></i></button>` : ''}
            <button class="btn-icon" title="Edit Renewal" data-action="edit" data-id="${AgentProApp.escapeHTML(r.id)}"><i class="fa-solid fa-pen"></i></button>
            <button class="btn-icon danger" title="Delete Renewal" data-action="delete" data-id="${AgentProApp.escapeHTML(r.id)}"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('button[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        if (action === 'remind') sendReminder(id);
        if (action === 'renewed') markRenewed(id);
        if (action === 'edit') openRenewalForm(id);
        if (action === 'delete') deleteRenewal(id);
      });
    });
  }

  function sendReminder(id) {
    const state = AgentProStorage.getState();
    const r = state.renewals.find((item) => item.id === id);
    if (!r) return;
    r.lastReminder = AgentProApp.todayISO();
    AgentProStorage.save();
    AgentProApp.pushNotification(
      'Simulated Email Sent',
      `Renewal reminder dispatched to ${r.clientName} for ${r.policyId} (${AgentProApp.formatCurrency(r.amount)}).`,
      'info',
      'renewals'
    );
    AgentProApp.toast(
      'Reminder Simulated',
      `Email alert logged for ${r.clientName} (${r.policyId}).`,
      'success'
    );
    render();
  }

  function markRenewed(id) {
    const state = AgentProStorage.getState();
    const r = state.renewals.find((item) => item.id === id);
    if (!r) return;
    r.status = 'Renewed';
    const pol = state.policies.find((p) => p.id === r.policyId);
    if (pol && pol.status === 'Renewal Due') pol.status = 'Active';
    AgentProStorage.save();
    AgentProApp.updateSidebarBadges();
    render();
    AgentProApp.toast('Policy Renewed', `${r.policyId} marked as Renewed.`, 'success');
  }

  function openRenewalForm(renewalId = null) {
    const state = AgentProStorage.getState();
    const existing = renewalId ? state.renewals.find((r) => r.id === renewalId) : null;
    const isEdit = !!existing;

    const policyOptions = state.policies
      .map(
        (p) =>
          `<option value="${AgentProApp.escapeHTML(p.id)}" data-amount="${p.premiumAmount}" ${existing?.policyId === p.id ? 'selected' : ''}>${p.id} – ${AgentProApp.escapeHTML(p.clientName)}</option>`
      )
      .join('');

    AgentProApp.openModal({
      title: `<i class="fa-solid fa-rotate text-primary"></i> ${isEdit ? 'Edit Renewal' : 'Schedule Renewal'}`,
      body: `
        <form id="renewalModalForm" class="form-grid">
          <div class="form-group full">
            <label class="form-label">Policy <span class="req">*</span></label>
            <select class="form-control" name="policyId" id="modalRenPolicySelect" required>
              <option value="">Select policy...</option>
              ${policyOptions}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Due Date <span class="req">*</span></label>
            <input type="date" class="form-control" name="dueDate" value="${existing?.dueDate || AgentProApp.todayISO()}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Renewal Amount (₹) <span class="req">*</span></label>
            <input type="number" class="form-control" name="amount" id="modalRenAmount" min="1" value="${existing?.amount || ''}" required />
          </div>
          <div class="form-group full">
            <label class="form-label">Renewal Status</label>
            <select class="form-control" name="status">
              ${AgentProData.RENEWAL_STATUSES.map((s) => `<option value="${s}" ${(existing?.status || 'Upcoming') === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="AgentProApp.closeModal()">Cancel</button>
        <button type="button" class="btn btn-primary" id="saveRenewalModalBtn">
          <i class="fa-solid fa-floppy-disk"></i> ${isEdit ? 'Save Changes' : 'Save Renewal'}
        </button>
      `
    });

    if (!isEdit) {
      const sel = document.getElementById('modalRenPolicySelect');
      sel.addEventListener('change', () => {
        const opt = sel.options[sel.selectedIndex];
        if (opt?.dataset.amount) document.getElementById('modalRenAmount').value = opt.dataset.amount;
      });
    }

    document.getElementById('saveRenewalModalBtn').addEventListener('click', () => {
      const form = document.getElementById('renewalModalForm');
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form).entries());
      const pol = state.policies.find((p) => p.id === data.policyId);

      const rec = {
        policyId: data.policyId,
        clientName: pol ? pol.clientName : 'Unknown Client',
        dueDate: data.dueDate,
        amount: Number(data.amount),
        status: data.status
      };

      if (isEdit) {
        Object.assign(existing, rec);
        AgentProApp.toast('Renewal Updated', `${existing.id} updated.`, 'success');
      } else {
        const id = AgentProStorage.generateId('REN', state.renewals);
        state.renewals.unshift({ id, ...rec, lastReminder: '' });
        AgentProApp.toast('Renewal Scheduled', `${id} added.`, 'success');
      }
      AgentProStorage.save();
      AgentProApp.closeModal();
      AgentProApp.updateSidebarBadges();
      render();
    });
  }

  function deleteRenewal(id) {
    const state = AgentProStorage.getState();
    const r = state.renewals.find((item) => item.id === id);
    if (!r) return;
    AgentProApp.confirmAction({
      title: 'Delete Renewal',
      message: `Delete renewal record ${r.id} for ${r.clientName}?`,
      confirmText: 'Delete',
      onConfirm: () => {
        state.renewals = state.renewals.filter((item) => item.id !== id);
        AgentProStorage.save();
        AgentProApp.updateSidebarBadges();
        render();
        AgentProApp.toast('Renewal Deleted', `${r.id} removed.`, 'warning');
      }
    });
  }

  function bindEvents() {
    document.getElementById('addRenewalBtn')?.addEventListener('click', () => openRenewalForm());
    document.getElementById('renewalSearchInput')?.addEventListener('input', render);
    document.getElementById('renewalFilterStatus')?.addEventListener('change', render);
    document.getElementById('exportRenewalsCsvBtn')?.addEventListener('click', () => {
      const list = getFilteredRenewals();
      AgentProApp.exportToCSV(
        'agentpro-renewals.csv',
        ['Renewal ID', 'Policy ID', 'Client Name', 'Due Date', 'Amount', 'Last Reminder', 'Status'],
        list.map((r) => [r.id, r.policyId, r.clientName, r.dueDate, r.amount, r.lastReminder, r.status])
      );
    });
  }

  document.addEventListener('DOMContentLoaded', bindEvents);
  AgentProApp.registerModule('renewals', { render });
})();
