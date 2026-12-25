/**
 * AgentPro – LIC Agent Management Portal
 * clients.js: Complete Client Management CRUD + Policy Portfolio modal
 */

(function () {
  function getFilteredClients() {
    const state = AgentProStorage.getState();
    const q = (document.getElementById('clientSearchInput')?.value || '').trim().toLowerCase();
    const cat = document.getElementById('clientFilterCategory')?.value || '';

    return state.clients.filter((c) => {
      const matchQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q);
      const matchCat = !cat || (c.category || 'Active') === cat;
      return matchQuery && matchCat;
    });
  }

  function render() {
    const state = AgentProStorage.getState();
    const list = getFilteredClients();
    const tbody = document.getElementById('clientsTableBody');
    const countLabel = document.getElementById('clientCountLabel');
    if (countLabel) countLabel.textContent = `${list.length} client${list.length !== 1 ? 's' : ''}`;

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i class="fa-solid fa-users-slash"></i><h4>No clients found</h4><p>Try adjusting your search or add a new client.</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map((c) => {
        const policyCount = state.policies.filter((p) => p.clientId === c.id || p.clientName === c.name).length;
        return `
        <tr>
          <td>
            <div class="flex items-center gap-3">
              <div class="avatar-sm">${AgentProApp.getInitials(c.name)}</div>
              <div>
                <div class="cell-primary">${AgentProApp.escapeHTML(c.name)}</div>
                <div class="cell-sub mono">${AgentProApp.escapeHTML(c.id)}</div>
              </div>
            </div>
          </td>
          <td>
            <div class="text-sm">${AgentProApp.escapeHTML(c.phone)}</div>
            <div class="cell-sub">${AgentProApp.escapeHTML(c.email)}</div>
          </td>
          <td>
            <div class="text-sm font-medium">${AgentProApp.escapeHTML(c.nomineeName || '—')}</div>
            <div class="cell-sub">${AgentProApp.escapeHTML(c.nomineeRelation || '')}</div>
          </td>
          <td>
            <span class="badge badge-primary badge-no-dot">${policyCount} polic${policyCount === 1 ? 'y' : 'ies'}</span>
          </td>
          <td>${AgentProApp.statusBadge(c.category || 'Active')}</td>
          <td class="text-right">
            <div class="table-actions">
              <button class="btn-icon" title="View Profile & Portfolio" data-action="view" data-id="${AgentProApp.escapeHTML(c.id)}"><i class="fa-solid fa-eye"></i></button>
              <button class="btn-icon" title="Edit Client" data-action="edit" data-id="${AgentProApp.escapeHTML(c.id)}"><i class="fa-solid fa-pen"></i></button>
              <button class="btn-icon danger" title="Delete Client" data-action="delete" data-id="${AgentProApp.escapeHTML(c.id)}"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>`;
      })
      .join('');

    tbody.querySelectorAll('button[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        if (action === 'view') viewClient(id);
        if (action === 'edit') openClientForm(id);
        if (action === 'delete') deleteClient(id);
      });
    });
  }

  function openClientForm(clientId = null) {
    const state = AgentProStorage.getState();
    const existing = clientId ? state.clients.find((c) => c.id === clientId) : null;
    const isEdit = !!existing;

    AgentProApp.openModal({
      title: `<i class="fa-solid ${isEdit ? 'fa-user-pen' : 'fa-user-plus'} text-primary"></i> ${isEdit ? 'Edit Client' : 'Add New Client'}`,
      body: `
        <form id="clientModalForm" class="form-grid">
          <div class="form-group">
            <label class="form-label">Full Name <span class="req">*</span></label>
            <input type="text" class="form-control" name="name" value="${AgentProApp.escapeHTML(existing?.name || '')}" required placeholder="e.g., Rohan Sharma" />
          </div>
          <div class="form-group">
            <label class="form-label">Email Address <span class="req">*</span></label>
            <input type="email" class="form-control" name="email" value="${AgentProApp.escapeHTML(existing?.email || '')}" required placeholder="name@example.com" />
          </div>
          <div class="form-group">
            <label class="form-label">Phone Number <span class="req">*</span></label>
            <input type="tel" class="form-control" name="phone" value="${AgentProApp.escapeHTML(existing?.phone || '')}" required placeholder="+91 98100 00000" />
          </div>
          <div class="form-group">
            <label class="form-label">Date of Birth</label>
            <input type="date" class="form-control" name="dob" value="${AgentProApp.escapeHTML(existing?.dob || '')}" />
          </div>
          <div class="form-group full">
            <label class="form-label">Address</label>
            <input type="text" class="form-control" name="address" value="${AgentProApp.escapeHTML(existing?.address || '')}" placeholder="Street, City, State - PIN" />
          </div>
          <div class="form-group">
            <label class="form-label">Nominee Name</label>
            <input type="text" class="form-control" name="nomineeName" value="${AgentProApp.escapeHTML(existing?.nomineeName || '')}" placeholder="e.g., Priya Sharma" />
          </div>
          <div class="form-group">
            <label class="form-label">Nominee Relationship</label>
            <input type="text" class="form-control" name="nomineeRelation" value="${AgentProApp.escapeHTML(existing?.nomineeRelation || '')}" placeholder="Spouse / Son / Father" />
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <select class="form-control" name="category">
              ${['Active', 'VIP', 'New', 'Follow-up']
                .map((cat) => `<option value="${cat}" ${(existing?.category || 'New') === cat ? 'selected' : ''}>${cat}</option>`)
                .join('')}
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label">Notes</label>
            <textarea class="form-control" name="notes" placeholder="Preferences, reminder instructions...">${AgentProApp.escapeHTML(existing?.notes || '')}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="AgentProApp.closeModal()">Cancel</button>
        <button type="button" class="btn btn-primary" id="saveClientModalBtn">
          <i class="fa-solid fa-floppy-disk"></i> ${isEdit ? 'Save Changes' : 'Create Client'}
        </button>
      `
    });

    document.getElementById('saveClientModalBtn').addEventListener('click', () => {
      const form = document.getElementById('clientModalForm');
      if (!form.reportValidity()) return;
      const fd = new FormData(form);
      const data = Object.fromEntries(fd.entries());

      if (isEdit) {
        const oldName = existing.name;
        Object.assign(existing, data);
        // Keep linked policy client names in sync
        state.policies.forEach((p) => {
          if (p.clientId === existing.id || p.clientName === oldName) p.clientName = existing.name;
        });
        AgentProApp.toast('Client Updated', `${existing.name} profile saved.`, 'success');
      } else {
        const newClient = {
          id: AgentProStorage.generateId('CLT', state.clients),
          ...data,
          createdAt: AgentProApp.todayISO()
        };
        state.clients.unshift(newClient);
        AgentProApp.toast('Client Added', `${newClient.name} (${newClient.id}) registered.`, 'success');
      }
      AgentProStorage.save();
      AgentProApp.closeModal();
      render();
      AgentProApp.updateSidebarBadges();
    });
  }

  function viewClient(clientId) {
    const state = AgentProStorage.getState();
    const c = state.clients.find((item) => item.id === clientId);
    if (!c) return;
    const policies = state.policies.filter((p) => p.clientId === c.id || p.clientName === c.name);
    const totalSum = policies.reduce((s, p) => s + Number(p.sumAssured || 0), 0);

    const portfolioRows = policies.length
      ? policies
          .map(
            (p) => `
          <tr>
            <td class="mono font-semibold">${AgentProApp.escapeHTML(p.id)}</td>
            <td>${AgentProApp.escapeHTML(p.type)}</td>
            <td class="mono">${AgentProApp.formatCurrency(p.premiumAmount)} <span class="text-xs text-muted">(${p.frequency})</span></td>
            <td class="mono">${AgentProApp.formatCurrency(p.sumAssured)}</td>
            <td>${AgentProApp.statusBadge(p.status)}</td>
          </tr>`
          )
          .join('')
      : `<tr><td colspan="5" class="text-center text-muted" style="padding:18px;">No policies linked to this client yet.</td></tr>`;

    AgentProApp.openModal({
      size: 'lg',
      title: `<i class="fa-solid fa-address-card text-primary"></i> ${AgentProApp.escapeHTML(c.name)} <span class="badge badge-primary badge-no-dot">${AgentProApp.escapeHTML(c.id)}</span>`,
      body: `
        <div class="detail-grid mb-4">
          <div class="detail-item"><div class="detail-label">Email</div><div class="detail-value">${AgentProApp.escapeHTML(c.email)}</div></div>
          <div class="detail-item"><div class="detail-label">Phone</div><div class="detail-value">${AgentProApp.escapeHTML(c.phone)}</div></div>
          <div class="detail-item"><div class="detail-label">Date of Birth</div><div class="detail-value">${AgentProApp.formatDate(c.dob)}</div></div>
          <div class="detail-item"><div class="detail-label">Category</div><div class="detail-value">${AgentProApp.statusBadge(c.category || 'Active')}</div></div>
          <div class="detail-item"><div class="detail-label">Nominee</div><div class="detail-value">${AgentProApp.escapeHTML(c.nomineeName || '—')} (${AgentProApp.escapeHTML(c.nomineeRelation || 'N/A')})</div></div>
          <div class="detail-item"><div class="detail-label">Joined Date</div><div class="detail-value">${AgentProApp.formatDate(c.createdAt)}</div></div>
          <div class="detail-item full"><div class="detail-label">Address</div><div class="detail-value">${AgentProApp.escapeHTML(c.address || '—')}</div></div>
          <div class="detail-item full"><div class="detail-label">Notes</div><div class="detail-value">${AgentProApp.escapeHTML(c.notes || 'No notes recorded.')}</div></div>
        </div>

        <div class="flex items-center justify-between mb-2">
          <h4 class="text-sm font-bold"><i class="fa-solid fa-briefcase text-primary"></i> Client Policy Portfolio (${policies.length})</h4>
          <span class="text-sm font-semibold text-primary">Total Sum Assured: ${AgentProApp.formatCurrency(totalSum)}</span>
        </div>
        <div class="table-responsive" style="border:1px solid var(--border);border-radius:var(--radius-sm);">
          <table class="data-table">
            <thead><tr><th>Policy ID</th><th>Plan Type</th><th>Premium</th><th>Sum Assured</th><th>Status</th></tr></thead>
            <tbody>${portfolioRows}</tbody>
          </table>
        </div>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="AgentProApp.closeModal()">Close</button>
        <button type="button" class="btn btn-primary" id="editFromViewClientBtn"><i class="fa-solid fa-pen"></i> Edit Client</button>
      `
    });

    document.getElementById('editFromViewClientBtn').addEventListener('click', () => openClientForm(c.id));
  }

  function deleteClient(clientId) {
    const state = AgentProStorage.getState();
    const c = state.clients.find((item) => item.id === clientId);
    if (!c) return;
    AgentProApp.confirmAction({
      title: 'Delete Client',
      message: `Are you sure you want to delete ${c.name} (${c.id})? Existing policy records will remain for historical tracking.`,
      confirmText: 'Delete Client',
      onConfirm: () => {
        state.clients = state.clients.filter((item) => item.id !== clientId);
        AgentProStorage.save();
        render();
        AgentProApp.toast('Client Deleted', `${c.name} has been removed.`, 'warning');
      }
    });
  }

  function bindEvents() {
    document.getElementById('addClientBtn')?.addEventListener('click', () => openClientForm());
    document.getElementById('clientSearchInput')?.addEventListener('input', render);
    document.getElementById('clientFilterCategory')?.addEventListener('change', render);
    document.getElementById('exportClientsCsvBtn')?.addEventListener('click', () => {
      const list = getFilteredClients();
      AgentProApp.exportToCSV(
        'agentpro-clients.csv',
        ['Client ID', 'Full Name', 'Email', 'Phone', 'DOB', 'Address', 'Nominee', 'Relationship', 'Category', 'Created'],
        list.map((c) => [c.id, c.name, c.email, c.phone, c.dob, c.address, c.nomineeName, c.nomineeRelation, c.category, c.createdAt])
      );
    });
  }

  document.addEventListener('DOMContentLoaded', bindEvents);
  AgentProApp.registerModule('clients', { render, viewClient, openClientForm });
})();
