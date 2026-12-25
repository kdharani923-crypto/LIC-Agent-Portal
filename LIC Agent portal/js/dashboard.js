/**
 * AgentPro – LIC Agent Management Portal
 * dashboard.js: Dynamic KPIs, Chart.js analytics, recent activity widgets
 */

(function () {
  let monthlyChart = null;
  let distChart = null;

  function chartColors() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      text: isDark ? '#CBD5E1' : '#475569',
      grid: isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.06)',
      primary: '#1E40AF',
      primaryFill: isDark ? 'rgba(59, 130, 246, 0.22)' : 'rgba(30, 64, 175, 0.12)',
      line: isDark ? '#60A5FA' : '#1E40AF'
    };
  }

  function renderKpis(state) {
    const totalClients = state.clients.length;
    const activePolicies = state.policies.filter((p) => p.status === 'Active').length;
    const totalCollected = state.premiums
      .filter((p) => p.status === 'Paid')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const pendingPremiums = state.premiums
      .filter((p) => p.status === 'Pending' || p.status === 'Overdue')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const totalCommission = state.commissions.reduce((sum, c) => sum + Number(c.amount || 0), 0);
    const upcomingRenewals = state.renewals.filter(
      (r) => r.status === 'Upcoming' || r.status === 'Overdue' || r.status === 'Grace Period'
    ).length;
    const overdueCount = state.premiums.filter((p) => p.status === 'Overdue').length;

    const kpis = [
      {
        label: 'Total Clients',
        value: totalClients,
        meta: `<span class="text-success"><i class="fa-solid fa-user-check"></i> ${state.leads.filter((l) => l.status !== 'Not Interested' && l.status !== 'Converted').length} active leads</span>`,
        icon: 'fa-users',
        color: 'blue'
      },
      {
        label: 'Active Policies',
        value: activePolicies,
        meta: `<span class="text-muted">${state.policies.length} total policies managed</span>`,
        icon: 'fa-file-contract',
        color: 'sky'
      },
      {
        label: 'Total Premium Collected',
        value: AgentProApp.formatCurrency(totalCollected),
        meta: `<span class="text-success"><i class="fa-solid fa-circle-check"></i> ${state.premiums.filter((p) => p.status === 'Paid').length} paid receipts</span>`,
        icon: 'fa-indian-rupee-sign',
        color: 'green'
      },
      {
        label: 'Pending Premiums',
        value: AgentProApp.formatCurrency(pendingPremiums),
        meta: overdueCount > 0
          ? `<span class="text-danger"><i class="fa-solid fa-triangle-exclamation"></i> ${overdueCount} overdue payment${overdueCount > 1 ? 's' : ''}</span>`
          : `<span class="text-success">No overdue dues</span>`,
        icon: 'fa-hourglass-half',
        color: overdueCount > 0 ? 'red' : 'amber'
      },
      {
        label: 'Total Commission Earned',
        value: AgentProApp.formatCurrency(totalCommission),
        meta: `<span class="text-muted">${state.commissions.length} saved records (sample rates)</span>`,
        icon: 'fa-sack-dollar',
        color: 'blue'
      },
      {
        label: 'Upcoming Renewals',
        value: upcomingRenewals,
        meta: `<span class="text-warning"><i class="fa-solid fa-bell"></i> Reminders scheduled</span>`,
        icon: 'fa-rotate',
        color: 'amber'
      }
    ];

    document.getElementById('dashboardKpis').innerHTML = kpis
      .map(
        (k) => `
      <div class="kpi-card">
        <div class="kpi-content">
          <div class="kpi-label">${k.label}</div>
          <div class="kpi-value">${k.value}</div>
          <div class="kpi-meta">${k.meta}</div>
        </div>
        <div class="kpi-icon ${k.color}">
          <i class="fa-solid ${k.icon}"></i>
        </div>
      </div>`
      )
      .join('');
  }

  function renderCharts(state) {
    if (typeof Chart === 'undefined') return;
    const c = chartColors();

    // Monthly Premium Collection (Jan - Dec 2026)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyTotals = new Array(12).fill(0);
    state.premiums.forEach((p) => {
      if (p.status !== 'Paid') return;
      const dt = p.paymentDate || p.dueDate;
      if (!dt) return;
      const m = new Date(dt + 'T00:00:00').getMonth();
      if (m >= 0 && m < 12) monthlyTotals[m] += Number(p.amount || 0);
    });

    const monthlyCtx = document.getElementById('dashMonthlyChart');
    if (monthlyChart) monthlyChart.destroy();
    monthlyChart = new Chart(monthlyCtx, {
      type: 'line',
      data: {
        labels: months,
        datasets: [
          {
            label: 'Collected Premium (₹)',
            data: monthlyTotals,
            borderColor: c.line,
            backgroundColor: c.primaryFill,
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointHoverRadius: 6,
            borderWidth: 2.5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ' ' + AgentProApp.formatCurrency(ctx.parsed.y)
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: c.text }
          },
          y: {
            beginAtZero: true,
            grid: { color: c.grid },
            ticks: {
              color: c.text,
              callback: (v) => '₹' + (v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v)
            }
          }
        }
      }
    });

    // Policy Distribution Doughnut
    const typeCounts = {};
    state.policies.forEach((p) => {
      typeCounts[p.type] = (typeCounts[p.type] || 0) + 1;
    });

    const distCtx = document.getElementById('dashPolicyDistChart');
    if (distChart) distChart.destroy();
    distChart = new Chart(distCtx, {
      type: 'doughnut',
      data: {
        labels: Object.keys(typeCounts),
        datasets: [
          {
            data: Object.values(typeCounts),
            backgroundColor: ['#1E40AF', '#2563EB', '#0EA5E9', '#16A34A', '#F59E0B', '#DC2626'],
            borderWidth: 2,
            borderColor: document.documentElement.getAttribute('data-theme') === 'dark' ? '#0F172A' : '#FFFFFF'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '64%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: c.text,
              boxWidth: 12,
              padding: 12,
              font: { size: 11 }
            }
          }
        }
      }
    });
  }

  function renderWidgets(state) {
    // Recent Transactions
    const recentTx = [...state.premiums]
      .sort((a, b) => (b.paymentDate || b.dueDate || '').localeCompare(a.paymentDate || a.dueDate || ''))
      .slice(0, 5);

    const txBody = document.getElementById('dashRecentTxBody');
    if (!recentTx.length) {
      txBody.innerHTML = `<tr><td colspan="4" class="text-center text-muted" style="padding:20px;">No transactions recorded yet.</td></tr>`;
    } else {
      txBody.innerHTML = recentTx
        .map(
          (p) => `
        <tr>
          <td>
            <div class="cell-primary">${AgentProApp.escapeHTML(p.clientName)}</div>
            <div class="cell-sub">${AgentProApp.formatDate(p.paymentDate || p.dueDate)}</div>
          </td>
          <td class="text-sm mono">${AgentProApp.escapeHTML(p.policyId)}</td>
          <td class="font-semibold mono">${AgentProApp.formatCurrency(p.amount)}</td>
          <td>${AgentProApp.statusBadge(p.status)}</td>
        </tr>`
        )
        .join('');
    }

    // Upcoming Premium Due List
    const dueList = state.premiums
      .filter((p) => p.status === 'Pending' || p.status === 'Overdue')
      .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
      .slice(0, 5);

    const dueContainer = document.getElementById('dashUpcomingDueList');
    if (!dueList.length) {
      dueContainer.innerHTML = `<div class="empty-state" style="padding:28px;"><i class="fa-solid fa-circle-check text-success"></i><p>All premiums are up to date!</p></div>`;
    } else {
      dueContainer.innerHTML = dueList
        .map(
          (p) => `
        <div class="compact-list-item">
          <div class="compact-item-left">
            <div class="avatar-sm" style="background:${p.status === 'Overdue' ? 'var(--danger-bg)' : 'var(--warning-bg)'};color:${p.status === 'Overdue' ? 'var(--danger)' : 'var(--warning)'};">
              <i class="fa-solid ${p.status === 'Overdue' ? 'fa-exclamation' : 'fa-clock'}"></i>
            </div>
            <div style="min-width:0;">
              <div class="compact-item-title truncate">${AgentProApp.escapeHTML(p.clientName)}</div>
              <div class="compact-item-sub">${AgentProApp.escapeHTML(p.policyId)} • Due ${AgentProApp.formatDate(p.dueDate)}</div>
            </div>
          </div>
          <div class="text-right">
            <div class="font-bold text-sm mono">${AgentProApp.formatCurrency(p.amount)}</div>
            ${AgentProApp.statusBadge(p.status)}
          </div>
        </div>`
        )
        .join('');
    }

    // Recent Client Registrations
    const recentClients = [...state.clients]
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
      .slice(0, 5);

    document.getElementById('dashRecentClientsList').innerHTML = recentClients
      .map(
        (c) => `
      <div class="compact-list-item">
        <div class="compact-item-left">
          <div class="avatar-sm">${AgentProApp.getInitials(c.name)}</div>
          <div style="min-width:0;">
            <div class="compact-item-title truncate">${AgentProApp.escapeHTML(c.name)}</div>
            <div class="compact-item-sub">${AgentProApp.escapeHTML(c.phone)} • Joined ${AgentProApp.formatDate(c.createdAt)}</div>
          </div>
        </div>
        ${AgentProApp.statusBadge(c.category || 'Active')}
      </div>`
      )
      .join('');

    // Agent Performance Summary
    const target = Number(state.settings.monthlyTarget) || 350000;
    const collected = state.premiums
      .filter((p) => p.status === 'Paid')
      .reduce((s, p) => s + Number(p.amount || 0), 0);
    const collectionPct = Math.min(100, Math.round((collected / target) * 100));

    const renewedCount = state.renewals.filter((r) => r.status === 'Renewed').length;
    const renewalPct = state.renewals.length ? Math.round((renewedCount / state.renewals.length) * 100) : 0;

    const convertedLeads = state.leads.filter((l) => l.status === 'Converted').length;
    const leadPct = state.leads.length ? Math.round((convertedLeads / state.leads.length) * 100) : 0;

    const settledClaims = state.claims.filter((c) => c.status === 'Settled' || c.status === 'Approved').length;
    const claimPct = state.claims.length ? Math.round((settledClaims / state.claims.length) * 100) : 0;

    document.getElementById('dashPerformanceSummary').innerHTML = `
      <div class="progress-row">
        <div class="progress-label-row">
          <span class="font-semibold">Annual Target Achievement</span>
          <span class="font-bold text-primary">${collectionPct}% (${AgentProApp.formatCurrency(collected)} / ${AgentProApp.formatCurrency(target)})</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${collectionPct}%;"></div></div>
      </div>
      <div class="progress-row">
        <div class="progress-label-row">
          <span class="font-semibold">Renewal Completion Rate</span>
          <span class="font-bold text-success">${renewalPct}% (${renewedCount}/${state.renewals.length})</span>
        </div>
        <div class="progress-track"><div class="progress-fill success" style="width:${renewalPct}%;"></div></div>
      </div>
      <div class="progress-row">
        <div class="progress-label-row">
          <span class="font-semibold">Lead Conversion Rate</span>
          <span class="font-bold text-warning">${leadPct}% (${convertedLeads}/${state.leads.length})</span>
        </div>
        <div class="progress-track"><div class="progress-fill warning" style="width:${leadPct}%;"></div></div>
      </div>
      <div class="progress-row">
        <div class="progress-label-row">
          <span class="font-semibold">Claim Approval / Settlement Rate</span>
          <span class="font-bold">${claimPct}% (${settledClaims}/${state.claims.length})</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${claimPct}%;"></div></div>
      </div>
    `;
  }

  function render() {
    const state = AgentProStorage.getState();
    renderKpis(state);
    renderCharts(state);
    renderWidgets(state);
  }

  function bindEvents() {
    document.getElementById('dashQuickClientBtn')?.addEventListener('click', () => {
      AgentProApp.navigate('clients');
      document.getElementById('addClientBtn')?.click();
    });
    document.getElementById('dashQuickPaymentBtn')?.addEventListener('click', () => {
      AgentProApp.navigate('premiums');
      document.getElementById('addPaymentBtn')?.click();
    });
    document.getElementById('dashViewAllPaymentsBtn')?.addEventListener('click', () => AgentProApp.navigate('premiums'));
    document.getElementById('dashViewAllClientsBtn')?.addEventListener('click', () => AgentProApp.navigate('clients'));
  }

  document.addEventListener('DOMContentLoaded', bindEvents);
  AgentProApp.registerModule('dashboard', { render });
})();
