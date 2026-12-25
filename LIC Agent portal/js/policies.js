/**
 * AgentPro – LIC Agent Management Portal
 * policies.js: Complete Policy Management CRUD + local document upload
 */

(function () {
  function populateFilterOptions() {
    const typeSel = document.getElementById('policyFilterType');
    const statusSel = document.getElementById('policyFilterStatus');
    if (typeSel && typeSel.options.length <= 1) {
      AgentProData.POLICY_TYPES.forEach((t) => {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = t;
        typeSel.appendChild(opt);
      });
    }
    if (statusSel && statusSel.options.length <= 1) {
      AgentProData.POLICY_STATUSES.forEach((s) => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        statusSel.appendChild(opt);
      });
    }
  }

  function getFilteredPolicies() {
    const state = AgentProStorage.getState();
    const q = (document.getElementById('policySearchInput')?.value || '').trim().toLowerCase();
    const type = document.getElementById('policyFilterType')?.value || '';
    const status = document.getElementById('policyFilterStatus')?.value || '';

    return state.policies.filter((p) => {
      const matchQ =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q);
      const matchType = !type || p.type === type;
      const matchStatus = !status || p.status === status;
      return matchQ && matchType && matchStatus;
    });
  }

  function render() {
    populateFilterOptions();
    const list = getFilteredPolicies();
    const tbody = document.getElementById('policiesTableBody');
    const countLabel = document.getElementById('policyCountLabel');
    if (countLabel) countLabel.textContent = `${list.length} polic${list.length !== 1 ? 'ies' : 'y'}`;

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state"><i class="fa-solid fa-file-circle-xmark"></i><h4>No policies found</h4><p>Adjust your filters or create a new policy.</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map(
        (p) => `
      <tr>
        <td class="mono font-semibold">${AgentProApp.escapeHTML(p.id)}</td>
        <td>
          <div class="cell-primary">${AgentProApp.escapeHTML(p.clientName)}</div>
          <div class="cell-sub">${AgentProApp.escapeHTML(p.frequency)} • ${p.term} yrs</div>
        </td>
        <td>${AgentProApp.escapeHTML(p.type)}</td>
        <td class="font-semibold mono">${AgentProApp.formatCurrency(p.premiumAmount)}</td>
        <td class="mono">${AgentProApp.formatCurrency(p.sumAssured)}</td>
        <td class="text-sm">${AgentProApp.formatDate(p.endDate)}</td>
        <td>${AgentProApp.statusBadge(p.status)}</td>
        <td class="text-right">
          <div class="table-actions">
            <button class="btn-icon" title="View Policy & Documents" data-action="view" data-id="${AgentProApp.escapeHTML(p.id)}"><i class="fa-solid fa-eye"></i></button>
            <button class="btn-icon" title="Edit Policy" data-action="edit" data-id="${AgentProApp.escapeHTML(p.id)}"><i class="fa-solid fa-pen"></i></button>
            <button class="btn-icon danger" title="Delete Policy" data-action="delete" data-id="${AgentProApp.escapeHTML(p.id)}"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('button[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const action = btn.dataset.action;
        if (action === 'view') viewPolicy(id);
        if (action === 'edit') openPolicyForm(id);
        if (action === 'delete') deletePolicy(id);
      });
    });
  }

  function openPolicyForm(policyId = null) {
    const state = AgentProStorage.getState();
    const existing = policyId ? state.policies.find((p) => p.id === policyId) : null;
    const isEdit = !!existing;

    const clientOptions = state.clients
      .map(
        (c) =>
          `<option value="${AgentProApp.escapeHTML(c.id)}" ${existing?.clientId === c.id || existing?.clientName === c.name ? 'selected' : ''}>${AgentProApp.escapeHTML(c.name)} (${c.id})</option>`
      )
      .join('');

    AgentProApp.openModal({
      title: `<i class="fa-solid fa-file-contract text-primary"></i> ${isEdit ? 'Edit Policy' : 'Create New Policy'}`,
      body: `
        <form id="policyModalForm" class="form-grid">
          <div class="form-group">
            <label class="form-label">Client <span class="req">*</span></label>
            <select class="form-control" name="clientId" required>
              <option value="">Select client...</option>
              ${clientOptions}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Policy Type <span class="req">*</span></label>
            <select class="form-control" name="type" required>
              ${AgentProData.POLICY_TYPES.map((t) => `<option value="${t}" ${existing?.type === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Premium Amount (₹) <span class="req">*</span></label>
            <input type="number" class="form-control" name="premiumAmount" min="500" step="100" value="${existing?.premiumAmount || ''}" required placeholder="e.g., 25000" />
          </div>
          <div class="form-group">
            <label class="form-label">Premium Frequency</label>
            <select class="form-control" name="frequency">
              ${AgentProData.FREQUENCIES.map((f) => `<option value="${f}" ${existing?.frequency === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Policy Term (Years) <span class="req">*</span></label>
            <input type="number" class="form-control" name="term" min="1" max="60" value="${existing?.term || 15}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Sum Assured (₹) <span class="req">*</span></label>
            <input type="number" class="form-control" name="sumAssured" min="10000" step="10000" value="${existing?.sumAssured || ''}" required placeholder="e.g., 1000000" />
          </div>
          <div class="form-group">
            <label class="form-label">Start Date <span class="req">*</span></label>
            <input type="date" class="form-control" name="startDate" value="${existing?.startDate || AgentProApp.todayISO()}" required />
          </div>
          <div class="form-group">
            <label class="form-label">End Date <span class="req">*</span></label>
            <input type="date" class="form-control" name="endDate" value="${existing?.endDate || ''}" required />
          </div>
          <div class="form-group full">
            <label class="form-label">Policy Status</label>
            <select class="form-control" name="status">
              ${AgentProData.POLICY_STATUSES.map((s) => `<option value="${s}" ${(existing?.status || 'Active') === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="AgentProApp.closeModal()">Cancel</button>
        <button type="button" class="btn btn-primary" id="savePolicyModalBtn">
          <i class="fa-solid fa-floppy-disk"></i> ${isEdit ? 'Save Changes' : 'Create Policy'}
        </button>
      `
    });

    document.getElementById('savePolicyModalBtn').addEventListener('click', () => {
      const form = document.getElementById('policyModalForm');
      if (!form.reportValidity()) return;
      const fd = new FormData(form);
      const data = Object.fromEntries(fd.entries());
      const client = state.clients.find((c) => c.id === data.clientId);

      const record = {
        clientId: data.clientId,
        clientName: client ? client.name : 'Unknown Client',
        type: data.type,
        premiumAmount: Number(data.premiumAmount),
        frequency: data.frequency,
        term: Number(data.term),
        sumAssured: Number(data.sumAssured),
        startDate: data.startDate,
        endDate: data.endDate,
        status: data.status
      };

      if (isEdit) {
        Object.assign(existing, record);
        AgentProApp.toast('Policy Updated', `${existing.id} changes saved.`, 'success');
      } else {
        const nextNum = state.policies.length + 1;
        const id = `POL-2026-${String(nextNum).padStart(3, '0')}`;
        const safeId = state.policies.some((p) => p.id === id)
          ? AgentProStorage.generateId('POL-2026', state.policies)
          : id;
        state.policies.unshift({ id: safeId, ...record, documents: [] });
        AgentProApp.toast('Policy Created', `${safeId} created for ${record.clientName}.`, 'success');
      }

      AgentProStorage.save();
      AgentProApp.closeModal();
      render();
      AgentProApp.updateSidebarBadges();
    });
  }

  function viewPolicy(policyId) {
    const state = AgentProStorage.getState();
    const p = state.policies.find((item) => item.id === policyId);
    if (!p) return;
    if (!Array.isArray(p.documents)) p.documents = [];

    const renderDocsHTML = () => {
      if (!p.documents.length) {
        return `<p class="text-xs text-muted mt-2">No documents uploaded yet. Files are stored locally in browser storage (max 350 KB each).</p>`;
      }
      return p.documents
        .map(
          (doc, idx) => `
        <div class="doc-item">
          <div class="flex items-center gap-2" style="min-width:0;">
            <i class="fa-solid fa-file-lines text-primary"></i>
            <span class="truncate font-medium">${AgentProApp.escapeHTML(doc.name)}</span>
            <span class="text-xs text-muted">(${Math.max(1, Math.round(doc.size / 1024))} KB)</span>
          </div>
          <div class="flex items-center gap-1">
            <a class="btn-icon" href="${doc.dataUrl}" download="${AgentProApp.escapeHTML(doc.name)}" title="Download"><i class="fa-solid fa-download"></i></a>
            <button class="btn-icon danger" data-doc-idx="${idx}" title="Remove"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>`
        )
        .join('');
    };

    AgentProApp.openModal({
      size: 'lg',
      title: `<i class="fa-solid fa-file-contract text-primary"></i> ${AgentProApp.escapeHTML(p.id)} ${AgentProApp.statusBadge(p.status)}`,
      body: `
        <div class="detail-grid mb-4">
          <div class="detail-item"><div class="detail-label">Client Name</div><div class="detail-value">${AgentProApp.escapeHTML(p.clientName)}</div></div>
          <div class="detail-item"><div class="detail-label">Plan Type</div><div class="detail-value">${AgentProApp.escapeHTML(p.type)}</div></div>
          <div class="detail-item"><div class="detail-label">Premium Amount</div><div class="detail-value mono font-bold">${AgentProApp.formatCurrency(p.premiumAmount)} (${p.frequency})</div></div>
          <div class="detail-item"><div class="detail-label">Sum Assured</div><div class="detail-value mono font-bold">${AgentProApp.formatCurrency(p.sumAssured)}</div></div>
          <div class="detail-item"><div class="detail-label">Policy Term</div><div class="detail-value">${p.term} years</div></div>
          <div class="detail-item"><div class="detail-label">Coverage Period</div><div class="detail-value">${AgentProApp.formatDate(p.startDate)} → ${AgentProApp.formatDate(p.endDate)}</div></div>
        </div>

        <div style="border-top:1px solid var(--border);padding-top:14px;">
          <div class="flex items-center justify-between" style="flex-wrap:wrap;gap:8px;">
            <h4 class="text-sm font-bold"><i class="fa-solid fa-paperclip text-primary"></i> Policy Documents (Local Storage)</h4>
            <label class="btn btn-soft btn-sm" style="cursor:pointer;">
              <i class="fa-solid fa-upload"></i> Upload Document
              <input type="file" id="policyDocUploadInput" class="hidden" accept=".pdf,.png,.jpg,.jpeg,.txt,.doc,.docx" />
            </label>
          </div>
          <div id="policyDocListContainer">${renderDocsHTML()}</div>
        </div>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="AgentProApp.closeModal()">Close</button>
        <button type="button" class="btn btn-primary" id="editFromViewPolicyBtn"><i class="fa-solid fa-pen"></i> Edit Policy</button>
      `
    });

    const wireDocDelete = () => {
      document.querySelectorAll('#policyDocListContainer button[data-doc-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.docIdx);
          p.documents.splice(idx, 1);
          AgentProStorage.save();
          document.getElementById('policyDocListContainer').innerHTML = renderDocsHTML();
          wireDocDelete();
          AgentProApp.toast('Document Removed', 'File removed from local storage.', 'info');
        });
      });
    };
    wireDocDelete();

    document.getElementById('policyDocUploadInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 350 * 1024) {
        AgentProApp.toast('File Too Large', 'Please choose a file under 350 KB for browser Local Storage.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        p.documents.push({
          name: file.name,
          size: file.size,
          type: file.type,
          dataUrl: reader.result,
          uploadedAt: AgentProApp.todayISO()
        });
        if (!AgentProStorage.save()) {
          p.documents.pop();
          AgentProApp.toast('Storage Full', 'Local Storage quota exceeded.', 'error');
          return;
        }
        document.getElementById('policyDocListContainer').innerHTML = renderDocsHTML();
        wireDocDelete();
        AgentProApp.toast('Document Uploaded', `${file.name} saved locally.`, 'success');
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('editFromViewPolicyBtn').addEventListener('click', () => openPolicyForm(p.id));
  }

  function deletePolicy(policyId) {
    const state = AgentProStorage.getState();
    const p = state.policies.find((item) => item.id === policyId);
    if (!p) return;
    AgentProApp.confirmAction({
      title: 'Delete Policy',
      message: `Are you sure you want to delete policy ${p.id} (${p.clientName})?`,
      confirmText: 'Delete Policy',
      onConfirm: () => {
        state.policies = state.policies.filter((item) => item.id !== policyId);
        AgentProStorage.save();
        render();
        AgentProApp.updateSidebarBadges();
        AgentProApp.toast('Policy Deleted', `${p.id} has been removed.`, 'warning');
      }
    });
  }

  function bindEvents() {
    document.getElementById('addPolicyBtn')?.addEventListener('click', () => openPolicyForm());
    document.getElementById('policySearchInput')?.addEventListener('input', render);
    document.getElementById('policyFilterType')?.addEventListener('change', render);
    document.getElementById('policyFilterStatus')?.addEventListener('change', render);
    document.getElementById('exportPoliciesCsvBtn')?.addEventListener('click', () => {
      const list = getFilteredPolicies();
      AgentProApp.exportToCSV(
        'agentpro-policies.csv',
        ['Policy ID', 'Client Name', 'Plan Type', 'Premium', 'Frequency', 'Term', 'Sum Assured', 'Start Date', 'End Date', 'Status'],
        list.map((p) => [p.id, p.clientName, p.type, p.premiumAmount, p.frequency, p.term, p.sumAssured, p.startDate, p.endDate, p.status])
      );
    });
  }

  document.addEventListener('DOMContentLoaded', bindEvents);
  AgentProApp.registerModule('policies', { render, viewPolicy, openPolicyForm });
})();
