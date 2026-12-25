/**
 * AgentPro – LIC Agent Management Portal
 * premiums.js: Premium Tracking, payment recording, status updates, overdue alerts
 */

(function () {
  function getFilteredPremiums() {
    const state = AgentProStorage.getState();
    const q = (document.getElementById('premiumSearchInput')?.value || '').trim().toLowerCase();
    const status = document.getElementById('premiumFilterStatus')?.value || '';

    return state.premiums.filter((p) => {
      const matchQ =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.policyId.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q);
      const matchStatus = !status || p.status === status;
      return matchQ && matchStatus;
    });
  }

  function renderSummary(state) {
    const paid = state.premiums.filter((p) => p.status === 'Paid').reduce((s, p) => s + Number(p.amount || 0), 0);
    const pending = state.premiums.filter((p) => p.status === 'Pending').reduce((s, p) => s + Number(p.amount || 0), 0);
    const overdue = state.premiums.filter((p) => p.status === 'Overdue').reduce((s, p) => s + Number(p.amount || 0), 0);
    const overdueCount = state.premiums.filter((p) => p.status === 'Overdue').length;

    document.getElementById('premiumSummaryKpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-content"><div class="kpi-label">Total Collected</div><div class="kpi-value">${AgentProApp.formatCurrency(paid)}</div></div>
        <div class="kpi-icon green"><i class="fa-solid fa-circle-check"></i></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-content"><div class="kpi-label">Pending Due</div><div class="kpi-value">${AgentProApp.formatCurrency(pending)}</div></div>
        <div class="kpi-icon amber"><i class="fa-solid fa-clock"></i></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-content"><div class="kpi-label">Overdue Amount</div><div class="kpi-value">${AgentProApp.formatCurrency(overdue)}</div></div>
        <div class="kpi-icon red"><i class="fa-solid fa-triangle-exclamation"></i></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-content"><div class="kpi-label">Overdue Policies</div><div class="kpi-value">${overdueCount}</div></div>
        <div class="kpi-icon blue"><i class="fa-solid fa-bell"></i></div>
      </div>
    `;
  }

  function render() {
    const state = AgentProStorage.getState();
    renderSummary(state);
    const list = getFilteredPremiums();
    const tbody = document.getElementById('premiumsTableBody');
    const countLabel = document.getElementById('premiumCountLabel');
    if (countLabel) countLabel.textContent = `${list.length} record${list.length !== 1 ? 's' : ''}`;

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state"><i class="fa-solid fa-receipt"></i><h4>No payment records found</h4><p>Record a new payment or adjust your filters.</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map(
        (p) => `
      <tr>
        <td class="mono font-semibold">${AgentProApp.escapeHTML(p.id)}</td>
        <td>
          <div class="cell-primary">${AgentProApp.escapeHTML(p.clientName)}</div>
          <div class="cell-sub mono">${AgentProApp.escapeHTML(p.policyId)}</div>
        </td>
        <td class="font-semibold mono">${AgentProApp.formatCurrency(p.amount)}</td>
        <td class="text-sm">${AgentProApp.formatDate(p.dueDate)}</td>
        <td class="text-sm">${p.paymentDate ? AgentProApp.formatDate(p.paymentDate) : '<span class="text-muted">—</span>'}</td>
        <td class="text-sm">${AgentProApp.escapeHTML(p.method || '—')}</td>
        <td>${AgentProApp.statusBadge(p.status)}</td>
        <td class="text-right">
          <div class="table-actions">
            ${p.status !== 'Paid' ? `<button class="btn-icon success" title="Mark as Paid" data-action="markPaid" data-id="${AgentProApp.escapeHTML(p.id)}"><i class="fa-solid fa-check"></i></button>` : ''}
            <button class="btn-icon" title="Edit Payment" data-action="edit" data-id="${AgentProApp.escapeHTML(p.id)}"><i class="fa-solid fa-pen"></i></button>
            <button class="btn-icon danger" title="Delete Record" data-action="delete" data-id="${AgentProApp.escapeHTML(p.id)}"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('button[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        if (action === 'markPaid') markPaid(id);
        if (action === 'edit') openPaymentForm(id);
        if (action === 'delete') deletePayment(id);
      });
    });
  }

  function markPaid(id) {
    const state = AgentProStorage.getState();
    const rec = state.premiums.find((p) => p.id === id);
    if (!rec) return;
    rec.status = 'Paid';
    rec.paymentDate = AgentProApp.todayISO();
    AgentProStorage.save();
    render();
    AgentProApp.updateSidebarBadges();
    AgentProApp.toast('Payment Recorded', `${rec.id} for ${rec.clientName} marked as Paid.`, 'success');
  }

  function openPaymentForm(paymentId = null) {
    const state = AgentProStorage.getState();
    const existing = paymentId ? state.premiums.find((p) => p.id === paymentId) : null;
    const isEdit = !!existing;

    const policyOptions = state.policies
      .map(
        (p) =>
          `<option value="${AgentProApp.escapeHTML(p.id)}" data-amount="${p.premiumAmount}" ${existing?.policyId === p.id ? 'selected' : ''}>${AgentProApp.escapeHTML(p.id)} – ${AgentProApp.escapeHTML(p.clientName)} (${AgentProApp.formatCurrency(p.premiumAmount)})</option>`
      )
      .join('');

    AgentProApp.openModal({
      title: `<i class="fa-solid fa-indian-rupee-sign text-primary"></i> ${isEdit ? 'Edit Payment Record' : 'Record Premium Payment'}`,
      body: `
        <form id="paymentModalForm" class="form-grid">
          <div class="form-group full">
            <label class="form-label">Policy <span class="req">*</span></label>
            <select class="form-control" name="policyId" id="modalPayPolicySelect" required>
              <option value="">Select policy...</option>
              ${policyOptions}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Amount (₹) <span class="req">*</span></label>
            <input type="number" class="form-control" name="amount" id="modalPayAmount" min="1" value="${existing?.amount || ''}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Payment Method</label>
            <select class="form-control" name="method">
              ${AgentProData.PAYMENT_METHODS.map((m) => `<option value="${m}" ${(existing?.method || 'UPI') === m ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Due Date <span class="req">*</span></label>
            <input type="date" class="form-control" name="dueDate" value="${existing?.dueDate || AgentProApp.todayISO()}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Payment Date</label>
            <input type="date" class="form-control" name="paymentDate" value="${existing?.paymentDate || AgentProApp.todayISO()}" />
          </div>
          <div class="form-group full">
            <label class="form-label">Payment Status</label>
            <select class="form-control" name="status">
              ${AgentProData.PAYMENT_STATUSES.map((s) => `<option value="${s}" ${(existing?.status || 'Paid') === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="AgentProApp.closeModal()">Cancel</button>
        <button type="button" class="btn btn-primary" id="savePaymentModalBtn">
          <i class="fa-solid fa-floppy-disk"></i> ${isEdit ? 'Save Changes' : 'Save Payment'}
        </button>
      `
    });

    const polSel = document.getElementById('modalPayPolicySelect');
    const amtInput = document.getElementById('modalPayAmount');
    if (!isEdit) {
      polSel.addEventListener('change', () => {
        const opt = polSel.options[polSel.selectedIndex];
        if (opt?.dataset.amount) amtInput.value = opt.dataset.amount;
      });
    }

    document.getElementById('savePaymentModalBtn').addEventListener('click', () => {
      const form = document.getElementById('paymentModalForm');
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form).entries());
      const pol = state.policies.find((p) => p.id === data.policyId);

      const record = {
        policyId: data.policyId,
        clientName: pol ? pol.clientName : 'Unknown Client',
        amount: Number(data.amount),
        dueDate: data.dueDate,
        paymentDate: data.status === 'Paid' ? data.paymentDate || AgentProApp.todayISO() : data.paymentDate || '',
        method: data.method,
        status: data.status
      };

      if (isEdit) {
        Object.assign(existing, record);
        AgentProApp.toast('Payment Updated', `${existing.id} updated.`, 'success');
      } else {
        const id = AgentProStorage.generateId('PAY', state.premiums);
        state.premiums.unshift({ id, ...record });
        AgentProApp.toast('Payment Recorded', `${id} (${AgentProApp.formatCurrency(record.amount)}) saved.`, 'success');
      }
      AgentProStorage.save();
      AgentProApp.closeModal();
      render();
      AgentProApp.updateSidebarBadges();
    });
  }

  function deletePayment(id) {
    const state = AgentProStorage.getState();
    const rec = state.premiums.find((p) => p.id === id);
    if (!rec) return;
    AgentProApp.confirmAction({
      title: 'Delete Payment Record',
      message: `Remove payment record ${rec.id} for ${rec.clientName}?`,
      confirmText: 'Delete',
      onConfirm: () => {
        state.premiums = state.premiums.filter((p) => p.id !== id);
        AgentProStorage.save();
        render();
        AgentProApp.updateSidebarBadges();
        AgentProApp.toast('Payment Deleted', `${rec.id} removed.`, 'warning');
      }
    });
  }

  function bindEvents() {
    document.getElementById('addPaymentBtn')?.addEventListener('click', () => openPaymentForm());
    document.getElementById('premiumSearchInput')?.addEventListener('input', render);
    document.getElementById('premiumFilterStatus')?.addEventListener('change', render);
    document.getElementById('exportPremiumsCsvBtn')?.addEventListener('click', () => {
      const list = getFilteredPremiums();
      AgentProApp.exportToCSV(
        'agentpro-premiums.csv',
        ['Payment ID', 'Policy ID', 'Client Name', 'Amount', 'Due Date', 'Payment Date', 'Method', 'Status'],
        list.map((p) => [p.id, p.policyId, p.clientName, p.amount, p.dueDate, p.paymentDate, p.method, p.status])
      );
    });
  }

  document.addEventListener('DOMContentLoaded', bindEvents);
  AgentProApp.registerModule('premiums', { render, openPaymentForm });
})();
