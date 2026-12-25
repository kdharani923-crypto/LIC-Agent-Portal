/**
 * AgentPro – LIC Agent Management Portal
 * claims.js: Claims registration, viewing, editing, status updates, CSV export
 */

(function () {
  function getFilteredClaims() {
    const state = AgentProStorage.getState();
    const q = (document.getElementById('claimSearchInput')?.value || '').trim().toLowerCase();
    const status = document.getElementById('claimFilterStatus')?.value || '';

    return state.claims.filter((c) => {
      const matchQ =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.policyId.toLowerCase().includes(q) ||
        c.clientName.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q);
      const matchStatus = !status || c.status === status;
      return matchQ && matchStatus;
    });
  }

  function render() {
    const list = getFilteredClaims();
    const tbody = document.getElementById('claimsTableBody');
    const countLabel = document.getElementById('claimCountLabel');
    if (countLabel) countLabel.textContent = `${list.length} claim${list.length !== 1 ? 's' : ''}`;

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><i class="fa-solid fa-file-shield"></i><h4>No claims found</h4><p>Register a new claim or adjust your filters.</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map(
        (c) => `
      <tr>
        <td class="mono font-semibold">${AgentProApp.escapeHTML(c.id)}</td>
        <td>
          <div class="cell-primary">${AgentProApp.escapeHTML(c.clientName)}</div>
          <div class="cell-sub mono">${AgentProApp.escapeHTML(c.policyId)}</div>
        </td>
        <td class="text-sm">${AgentProApp.escapeHTML(c.type)}</td>
        <td class="text-sm">${AgentProApp.formatDate(c.claimDate)}</td>
        <td class="mono font-semibold">${AgentProApp.formatCurrency(c.amount)}</td>
        <td>${AgentProApp.statusBadge(c.status)}</td>
        <td class="text-right">
          <div class="table-actions">
            <button class="btn-icon" title="View Claim Details" data-action="view" data-id="${AgentProApp.escapeHTML(c.id)}"><i class="fa-solid fa-eye"></i></button>
            <button class="btn-icon" title="Edit / Update Status" data-action="edit" data-id="${AgentProApp.escapeHTML(c.id)}"><i class="fa-solid fa-pen"></i></button>
            <button class="btn-icon danger" title="Delete Claim" data-action="delete" data-id="${AgentProApp.escapeHTML(c.id)}"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('button[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        if (action === 'view') viewClaim(id);
        if (action === 'edit') openClaimForm(id);
        if (action === 'delete') deleteClaim(id);
      });
    });
  }

  function viewClaim(id) {
    const state = AgentProStorage.getState();
    const c = state.claims.find((item) => item.id === id);
    if (!c) return;

    AgentProApp.openModal({
      title: `<i class="fa-solid fa-file-shield text-primary"></i> ${AgentProApp.escapeHTML(c.id)} ${AgentProApp.statusBadge(c.status)}`,
      body: `
        <div class="detail-grid">
          <div class="detail-item"><div class="detail-label">Client Name</div><div class="detail-value">${AgentProApp.escapeHTML(c.clientName)}</div></div>
          <div class="detail-item"><div class="detail-label">Policy ID</div><div class="detail-value mono">${AgentProApp.escapeHTML(c.policyId)}</div></div>
          <div class="detail-item"><div class="detail-label">Claim Type</div><div class="detail-value">${AgentProApp.escapeHTML(c.type)}</div></div>
          <div class="detail-item"><div class="detail-label">Claim Date</div><div class="detail-value">${AgentProApp.formatDate(c.claimDate)}</div></div>
          <div class="detail-item"><div class="detail-label">Claim Amount</div><div class="detail-value mono font-bold">${AgentProApp.formatCurrency(c.amount)}</div></div>
          <div class="detail-item"><div class="detail-label">Current Status</div><div class="detail-value">${AgentProApp.statusBadge(c.status)}</div></div>
          <div class="detail-item full"><div class="detail-label">Description</div><div class="detail-value">${AgentProApp.escapeHTML(c.description || '—')}</div></div>
        </div>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="AgentProApp.closeModal()">Close</button>
        <button type="button" class="btn btn-primary" id="editFromViewClaimBtn"><i class="fa-solid fa-pen"></i> Update Claim</button>
      `
    });
    document.getElementById('editFromViewClaimBtn').addEventListener('click', () => openClaimForm(c.id));
  }

  function openClaimForm(claimId = null) {
    const state = AgentProStorage.getState();
    const existing = claimId ? state.claims.find((c) => c.id === claimId) : null;
    const isEdit = !!existing;

    const policyOptions = state.policies
      .map(
        (p) =>
          `<option value="${AgentProApp.escapeHTML(p.id)}" ${existing?.policyId === p.id ? 'selected' : ''}>${p.id} – ${AgentProApp.escapeHTML(p.clientName)} (${p.type})</option>`
      )
      .join('');

    AgentProApp.openModal({
      title: `<i class="fa-solid fa-file-shield text-primary"></i> ${isEdit ? 'Edit Claim' : 'Register New Claim'}`,
      body: `
        <form id="claimModalForm" class="form-grid">
          <div class="form-group full">
            <label class="form-label">Policy <span class="req">*</span></label>
            <select class="form-control" name="policyId" required>
              <option value="">Select policy...</option>
              ${policyOptions}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Claim Type <span class="req">*</span></label>
            <select class="form-control" name="type">
              ${AgentProData.CLAIM_TYPES.map((t) => `<option value="${t}" ${existing?.type === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Claim Date <span class="req">*</span></label>
            <input type="date" class="form-control" name="claimDate" value="${existing?.claimDate || AgentProApp.todayISO()}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Claim Amount (₹) <span class="req">*</span></label>
            <input type="number" class="form-control" name="amount" min="1" value="${existing?.amount || ''}" required placeholder="e.g., 50000" />
          </div>
          <div class="form-group">
            <label class="form-label">Claim Status</label>
            <select class="form-control" name="status">
              ${AgentProData.CLAIM_STATUSES.map((s) => `<option value="${s}" ${(existing?.status || 'Submitted') === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label">Description</label>
            <textarea class="form-control" name="description" placeholder="Provide claim reason and supporting document details...">${AgentProApp.escapeHTML(existing?.description || '')}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="AgentProApp.closeModal()">Cancel</button>
        <button type="button" class="btn btn-primary" id="saveClaimModalBtn">
          <i class="fa-solid fa-floppy-disk"></i> ${isEdit ? 'Save Changes' : 'Submit Claim'}
        </button>
      `
    });

    document.getElementById('saveClaimModalBtn').addEventListener('click', () => {
      const form = document.getElementById('claimModalForm');
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form).entries());
      const pol = state.policies.find((p) => p.id === data.policyId);

      const rec = {
        policyId: data.policyId,
        clientName: pol ? pol.clientName : 'Unknown Client',
        claimDate: data.claimDate,
        amount: Number(data.amount),
        type: data.type,
        description: data.description,
        status: data.status
      };

      if (isEdit) {
        Object.assign(existing, rec);
        AgentProApp.toast('Claim Updated', `${existing.id} status set to ${existing.status}.`, 'success');
      } else {
        const id = AgentProStorage.generateId('CLM', state.claims);
        state.claims.unshift({ id, ...rec });
        AgentProApp.pushNotification('New Claim Registered', `${id} submitted for ${rec.clientName} (${AgentProApp.formatCurrency(rec.amount)}).`, 'info', 'claims');
        AgentProApp.toast('Claim Registered', `${id} submitted successfully.`, 'success');
      }
      AgentProStorage.save();
      AgentProApp.closeModal();
      render();
    });
  }

  function deleteClaim(id) {
    const state = AgentProStorage.getState();
    const c = state.claims.find((item) => item.id === id);
    if (!c) return;
    AgentProApp.confirmAction({
      title: 'Delete Claim',
      message: `Delete claim record ${c.id} for ${c.clientName}?`,
      confirmText: 'Delete',
      onConfirm: () => {
        state.claims = state.claims.filter((item) => item.id !== id);
        AgentProStorage.save();
        render();
        AgentProApp.toast('Claim Deleted', `${c.id} removed.`, 'warning');
      }
    });
  }

  function bindEvents() {
    document.getElementById('addClaimBtn')?.addEventListener('click', () => openClaimForm());
    document.getElementById('claimSearchInput')?.addEventListener('input', render);
    document.getElementById('claimFilterStatus')?.addEventListener('change', render);
    document.getElementById('exportClaimsCsvBtn')?.addEventListener('click', () => {
      const list = getFilteredClaims();
      AgentProApp.exportToCSV(
        'agentpro-claims.csv',
        ['Claim ID', 'Policy ID', 'Client Name', 'Type', 'Claim Date', 'Amount', 'Status', 'Description'],
        list.map((c) => [c.id, c.policyId, c.clientName, c.type, c.claimDate, c.amount, c.status, c.description])
      );
    });
  }

  document.addEventListener('DOMContentLoaded', bindEvents);
  AgentProApp.registerModule('claims', { render, viewClaim });
})();
