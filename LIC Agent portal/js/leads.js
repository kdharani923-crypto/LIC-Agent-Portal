/**
 * AgentPro – LIC Agent Management Portal
 * leads.js: Lead Management CRUD, status pipeline, and Convert Lead to Client
 */

(function () {
  function getFilteredLeads() {
    const state = AgentProStorage.getState();
    const q = (document.getElementById('leadSearchInput')?.value || '').trim().toLowerCase();
    const status = document.getElementById('leadFilterStatus')?.value || '';

    return state.leads.filter((l) => {
      const matchQ =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.id.toLowerCase().includes(q) ||
        (l.phone || '').includes(q) ||
        (l.interest || '').toLowerCase().includes(q) ||
        (l.source || '').toLowerCase().includes(q);
      const matchStatus = !status || l.status === status;
      return matchQ && matchStatus;
    });
  }

  function render() {
    const list = getFilteredLeads();
    const tbody = document.getElementById('leadsTableBody');
    const countLabel = document.getElementById('leadCountLabel');
    if (countLabel) countLabel.textContent = `${list.length} lead${list.length !== 1 ? 's' : ''}`;

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i class="fa-solid fa-user-plus"></i><h4>No leads found</h4><p>Add a new prospect or adjust your filters.</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map(
        (l) => `
      <tr>
        <td>
          <div class="flex items-center gap-3">
            <div class="avatar-sm">${AgentProApp.getInitials(l.name)}</div>
            <div>
              <div class="cell-primary">${AgentProApp.escapeHTML(l.name)}</div>
              <div class="cell-sub">${AgentProApp.escapeHTML(l.phone)} • ${AgentProApp.escapeHTML(l.email || '')}</div>
            </div>
          </div>
        </td>
        <td class="text-sm font-medium">${AgentProApp.escapeHTML(l.interest || '—')}</td>
        <td class="mono font-semibold">${AgentProApp.formatCurrency(l.budget || 0)}</td>
        <td class="text-sm text-secondary">${AgentProApp.escapeHTML(l.source || '—')}</td>
        <td>${AgentProApp.statusBadge(l.status)}</td>
        <td class="text-right">
          <div class="table-actions">
            ${
              l.status !== 'Converted'
                ? `<button class="btn-icon success" title="Convert Lead to Client" data-action="convert" data-id="${AgentProApp.escapeHTML(l.id)}"><i class="fa-solid fa-user-check"></i></button>`
                : ''
            }
            <button class="btn-icon" title="Edit Lead" data-action="edit" data-id="${AgentProApp.escapeHTML(l.id)}"><i class="fa-solid fa-pen"></i></button>
            <button class="btn-icon danger" title="Delete Lead" data-action="delete" data-id="${AgentProApp.escapeHTML(l.id)}"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('button[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        if (action === 'convert') convertLead(id);
        if (action === 'edit') openLeadForm(id);
        if (action === 'delete') deleteLead(id);
      });
    });
  }

  function convertLead(leadId) {
    const state = AgentProStorage.getState();
    const lead = state.leads.find((l) => l.id === leadId);
    if (!lead || lead.status === 'Converted') return;

    AgentProApp.confirmAction({
      title: 'Convert Lead to Client',
      message: `Convert "${lead.name}" into a registered client? Their contact details and notes will be copied to the Clients module.`,
      confirmText: 'Convert Now',
      confirmClass: 'btn-success',
      onConfirm: () => {
        const newClientId = AgentProStorage.generateId('CLT', state.clients);
        state.clients.unshift({
          id: newClientId,
          name: lead.name,
          email: lead.email || `${lead.name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
          phone: lead.phone,
          address: 'To be updated',
          dob: '',
          nomineeName: '',
          nomineeRelation: '',
          notes: `Converted from lead ${lead.id}. Interest: ${lead.interest}. ${lead.notes || ''}`.trim(),
          category: 'New',
          createdAt: AgentProApp.todayISO()
        });
        lead.status = 'Converted';
        lead.notes = `${lead.notes ? lead.notes + ' | ' : ''}Converted to ${newClientId}.`;
        AgentProStorage.save();
        render();
        AgentProApp.pushNotification('Lead Converted', `${lead.name} is now registered as ${newClientId}.`, 'success', 'clients');
        AgentProApp.toast('Lead Converted', `${lead.name} added to Clients as ${newClientId}.`, 'success');
      }
    });
  }

  function openLeadForm(leadId = null) {
    const state = AgentProStorage.getState();
    const existing = leadId ? state.leads.find((l) => l.id === leadId) : null;
    const isEdit = !!existing;

    AgentProApp.openModal({
      title: `<i class="fa-solid fa-user-plus text-primary"></i> ${isEdit ? 'Edit Lead' : 'Add Prospective Lead'}`,
      body: `
        <form id="leadModalForm" class="form-grid">
          <div class="form-group">
            <label class="form-label">Full Name <span class="req">*</span></label>
            <input type="text" class="form-control" name="name" value="${AgentProApp.escapeHTML(existing?.name || '')}" required placeholder="e.g., Nikhil Joshi" />
          </div>
          <div class="form-group">
            <label class="form-label">Phone Number <span class="req">*</span></label>
            <input type="tel" class="form-control" name="phone" value="${AgentProApp.escapeHTML(existing?.phone || '')}" required placeholder="+91 98111 00000" />
          </div>
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" class="form-control" name="email" value="${AgentProApp.escapeHTML(existing?.email || '')}" placeholder="name@example.com" />
          </div>
          <div class="form-group">
            <label class="form-label">Policy Interest</label>
            <select class="form-control" name="interest">
              ${AgentProData.POLICY_TYPES.map((t) => `<option value="${t}" ${existing?.interest === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Estimated Annual Budget (₹)</label>
            <input type="number" class="form-control" name="budget" min="0" step="1000" value="${existing?.budget || ''}" placeholder="e.g., 35000" />
          </div>
          <div class="form-group">
            <label class="form-label">Lead Source</label>
            <select class="form-control" name="source">
              ${['Referral', 'Website Inquiry', 'LinkedIn', 'Walk-in', 'Seminar', 'Campaign', 'Phone Call']
                .map((s) => `<option value="${s}" ${(existing?.source || 'Referral') === s ? 'selected' : ''}>${s}</option>`)
                .join('')}
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label">Lead Status</label>
            <select class="form-control" name="status">
              ${AgentProData.LEAD_STATUSES.map((s) => `<option value="${s}" ${(existing?.status || 'New') === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label">Follow-up Notes</label>
            <textarea class="form-control" name="notes" placeholder="Call summary, next follow-up date...">${AgentProApp.escapeHTML(existing?.notes || '')}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="AgentProApp.closeModal()">Cancel</button>
        <button type="button" class="btn btn-primary" id="saveLeadModalBtn">
          <i class="fa-solid fa-floppy-disk"></i> ${isEdit ? 'Save Changes' : 'Add Lead'}
        </button>
      `
    });

    document.getElementById('saveLeadModalBtn').addEventListener('click', () => {
      const form = document.getElementById('leadModalForm');
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form).entries());
      data.budget = Number(data.budget) || 0;

      if (isEdit) {
        Object.assign(existing, data);
        AgentProApp.toast('Lead Updated', `${existing.name} updated.`, 'success');
      } else {
        const id = AgentProStorage.generateId('LD', state.leads);
        state.leads.unshift({ id, ...data, createdAt: AgentProApp.todayISO() });
        AgentProApp.toast('Lead Added', `${data.name} (${id}) added to pipeline.`, 'success');
      }
      AgentProStorage.save();
      AgentProApp.closeModal();
      render();
    });
  }

  function deleteLead(id) {
    const state = AgentProStorage.getState();
    const l = state.leads.find((item) => item.id === id);
    if (!l) return;
    AgentProApp.confirmAction({
      title: 'Delete Lead',
      message: `Remove prospect ${l.name} (${l.id}) from leads?`,
      confirmText: 'Delete',
      onConfirm: () => {
        state.leads = state.leads.filter((item) => item.id !== id);
        AgentProStorage.save();
        render();
        AgentProApp.toast('Lead Deleted', `${l.name} removed.`, 'warning');
      }
    });
  }

  function bindEvents() {
    document.getElementById('addLeadBtn')?.addEventListener('click', () => openLeadForm());
    document.getElementById('leadSearchInput')?.addEventListener('input', render);
    document.getElementById('leadFilterStatus')?.addEventListener('change', render);
    document.getElementById('exportLeadsCsvBtn')?.addEventListener('click', () => {
      const list = getFilteredLeads();
      AgentProApp.exportToCSV(
        'agentpro-leads.csv',
        ['Lead ID', 'Name', 'Phone', 'Email', 'Interest', 'Budget', 'Source', 'Status', 'Created'],
        list.map((l) => [l.id, l.name, l.phone, l.email, l.interest, l.budget, l.source, l.status, l.createdAt])
      );
    });
  }

  document.addEventListener('DOMContentLoaded', bindEvents);
  AgentProApp.registerModule('leads', { render });
})();
