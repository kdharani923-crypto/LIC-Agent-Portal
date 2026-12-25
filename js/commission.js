/**
 * AgentPro – LIC Agent Management Portal
 * commission.js: Commission Calculator using configurable sample project rates
 */

(function () {
  let lastCalculated = null;

  function getRates() {
    const state = AgentProStorage.getState();
    return state.settings.commissionRates || AgentProData.DEFAULT_COMMISSION_RATES;
  }

  function rateForCategory(category) {
    const rates = getRates();
    if (category === 'Year 1') return Number(rates.year1) || 0;
    if (category === 'Year 2') return Number(rates.year2) || 0;
    if (category === 'Year 3-5') return Number(rates.year3to5) || 0;
    return Number(rates.renewal) || 0;
  }

  function renderRateTiers() {
    const r = getRates();
    document.getElementById('commissionRateTiers').innerHTML = `
      <div class="rate-tier-card"><div class="tier-name">Year 1</div><div class="tier-val">${r.year1}%</div></div>
      <div class="rate-tier-card"><div class="tier-name">Year 2</div><div class="tier-val">${r.year2}%</div></div>
      <div class="rate-tier-card"><div class="tier-name">Year 3–5</div><div class="tier-val">${r.year3to5}%</div></div>
      <div class="rate-tier-card"><div class="tier-name">Renewal</div><div class="tier-val">${r.renewal}%</div></div>
    `;
  }

  function populatePolicies() {
    const state = AgentProStorage.getState();
    const sel = document.getElementById('commPolicySelect');
    const prev = sel.value;
    sel.innerHTML = state.policies
      .map(
        (p) =>
          `<option value="${AgentProApp.escapeHTML(p.id)}" data-amount="${p.premiumAmount}">${AgentProApp.escapeHTML(p.id)} – ${AgentProApp.escapeHTML(p.clientName)} (${p.type})</option>`
      )
      .join('');
    if (prev && state.policies.some((p) => p.id === prev)) sel.value = prev;

    const premInput = document.getElementById('commPremiumInput');
    if (!premInput.value && sel.options[sel.selectedIndex]?.dataset.amount) {
      premInput.value = sel.options[sel.selectedIndex].dataset.amount;
    }
  }

  function calculate() {
    const state = AgentProStorage.getState();
    const policyId = document.getElementById('commPolicySelect').value;
    const premium = Number(document.getElementById('commPremiumInput').value) || 0;
    const category = document.getElementById('commCategorySelect').value;
    const policy = state.policies.find((p) => p.id === policyId);

    const rate = rateForCategory(category);
    const amount = Math.round((premium * rate) / 100);

    lastCalculated = {
      policyId,
      clientName: policy ? policy.clientName : 'N/A',
      category,
      eligiblePremium: premium,
      rate,
      amount
    };

    document.getElementById('commResultAmount').textContent = AgentProApp.formatCurrency(amount);
    document.getElementById('commResultSubtitle').textContent = `${rate}% sample rate on ${AgentProApp.formatCurrency(premium)} eligible premium`;
    document.getElementById('commBreakPolicy').textContent = policy ? `${policy.id} (${policy.clientName})` : '—';
    document.getElementById('commBreakPremium').textContent = AgentProApp.formatCurrency(premium);
    document.getElementById('commBreakCategory').textContent = category;
    document.getElementById('commBreakRate').textContent = `${rate}%`;
  }

  function renderHistory() {
    const state = AgentProStorage.getState();
    const tbody = document.getElementById('commissionHistoryBody');
    const total = state.commissions.reduce((s, c) => s + Number(c.amount || 0), 0);
    document.getElementById('commHistoryTotal').textContent = `Total: ${AgentProApp.formatCurrency(total)}`;

    if (!state.commissions.length) {
      tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state"><i class="fa-solid fa-calculator"></i><h4>No commission records saved</h4><p>Calculate a commission above and click "Save to History".</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = state.commissions
      .map(
        (c) => `
      <tr>
        <td class="mono font-semibold">${AgentProApp.escapeHTML(c.id)}</td>
        <td class="mono">${AgentProApp.escapeHTML(c.policyId)}</td>
        <td class="font-medium">${AgentProApp.escapeHTML(c.clientName)}</td>
        <td><span class="badge badge-primary badge-no-dot">${AgentProApp.escapeHTML(c.category)}</span></td>
        <td class="mono">${AgentProApp.formatCurrency(c.eligiblePremium)}</td>
        <td class="mono font-semibold">${c.rate}%</td>
        <td class="mono font-bold text-success">${AgentProApp.formatCurrency(c.amount)}</td>
        <td class="text-sm">${AgentProApp.formatDate(c.date)}</td>
        <td class="text-right">
          <button class="btn-icon danger" title="Delete Entry" data-id="${AgentProApp.escapeHTML(c.id)}"><i class="fa-solid fa-trash"></i></button>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('button[data-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        AgentProApp.confirmAction({
          title: 'Delete Commission Record',
          message: `Delete commission entry ${id} from history?`,
          confirmText: 'Delete',
          onConfirm: () => {
            state.commissions = state.commissions.filter((c) => c.id !== id);
            AgentProStorage.save();
            renderHistory();
            AgentProApp.toast('Record Deleted', `${id} removed from commission history.`, 'warning');
          }
        });
      });
    });
  }

  function render() {
    renderRateTiers();
    populatePolicies();
    calculate();
    renderHistory();
  }

  function bindEvents() {
    document.getElementById('commPolicySelect')?.addEventListener('change', (e) => {
      const opt = e.target.options[e.target.selectedIndex];
      if (opt?.dataset.amount) {
        document.getElementById('commPremiumInput').value = opt.dataset.amount;
      }
      calculate();
    });
    document.getElementById('commPremiumInput')?.addEventListener('input', calculate);
    document.getElementById('commCategorySelect')?.addEventListener('change', calculate);

    document.getElementById('commissionCalcForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      calculate();
      AgentProApp.toast('Commission Calculated', `Estimated: ${AgentProApp.formatCurrency(lastCalculated.amount)} (${lastCalculated.rate}%).`, 'info');
    });

    document.getElementById('saveCommissionBtn')?.addEventListener('click', () => {
      calculate();
      if (!lastCalculated || lastCalculated.eligiblePremium <= 0) {
        AgentProApp.toast('Invalid Amount', 'Enter a valid eligible premium amount first.', 'error');
        return;
      }
      const state = AgentProStorage.getState();
      const entry = {
        id: AgentProStorage.generateId('COM', state.commissions),
        ...lastCalculated,
        date: AgentProApp.todayISO()
      };
      state.commissions.unshift(entry);
      AgentProStorage.save();
      renderHistory();
      AgentProApp.toast('Saved to History', `${entry.id}: ${AgentProApp.formatCurrency(entry.amount)} recorded.`, 'success');
    });

    document.getElementById('exportCommissionCsvBtn')?.addEventListener('click', () => {
      const state = AgentProStorage.getState();
      AgentProApp.exportToCSV(
        'agentpro-commission-history.csv',
        ['ID', 'Policy ID', 'Client Name', 'Category', 'Eligible Premium', 'Sample Rate (%)', 'Commission Amount', 'Date'],
        state.commissions.map((c) => [c.id, c.policyId, c.clientName, c.category, c.eligiblePremium, c.rate, c.amount, c.date])
      );
    });
  }

  document.addEventListener('DOMContentLoaded', bindEvents);
  AgentProApp.registerModule('commission', { render });
})();
