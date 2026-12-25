/**
 * AgentPro – LIC Agent Management Portal
 * reports.js: Analytics charts, date range filters, CSV, Printable & PDF export
 */

(function () {
  let charts = {};

  function destroyCharts() {
    Object.values(charts).forEach((ch) => {
      if (ch && typeof ch.destroy === 'function') ch.destroy();
    });
    charts = {};
  }

  function inDateRange(isoDate, from, to) {
    if (!isoDate) return true;
    if (from && isoDate < from) return false;
    if (to && isoDate > to) return false;
    return true;
  }

  function getFilteredData() {
    const state = AgentProStorage.getState();
    const from = document.getElementById('reportFromDate')?.value || '';
    const to = document.getElementById('reportToDate')?.value || '';

    const rangeLabel = document.getElementById('reportRangeLabel');
    if (rangeLabel) {
      rangeLabel.textContent = from || to ? `Filtered: ${from || 'Start'} to ${to || 'Present'}` : 'Showing all records';
    }

    return {
      clients: state.clients.filter((c) => inDateRange(c.createdAt, from, to)),
      policies: state.policies.filter((p) => inDateRange(p.startDate, from, to)),
      premiums: state.premiums.filter((p) => inDateRange(p.paymentDate || p.dueDate, from, to)),
      commissions: state.commissions.filter((c) => inDateRange(c.date, from, to)),
      renewals: state.renewals.filter((r) => inDateRange(r.dueDate, from, to))
    };
  }

  function render() {
    const data = getFilteredData();
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textCol = isDark ? '#CBD5E1' : '#475569';
    const gridCol = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.06)';

    const totalPolicies = data.policies.length;
    const totalCollected = data.premiums
      .filter((p) => p.status === 'Paid')
      .reduce((s, p) => s + Number(p.amount || 0), 0);
    const totalCommission = data.commissions.reduce((s, c) => s + Number(c.amount || 0), 0);
    const renewedCount = data.renewals.filter((r) => r.status === 'Renewed').length;

    document.getElementById('reportsSummaryKpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-content"><div class="kpi-label">Policies Sold</div><div class="kpi-value">${totalPolicies}</div></div>
        <div class="kpi-icon blue"><i class="fa-solid fa-file-contract"></i></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-content"><div class="kpi-label">Premium Collected</div><div class="kpi-value">${AgentProApp.formatCurrency(totalCollected)}</div></div>
        <div class="kpi-icon green"><i class="fa-solid fa-indian-rupee-sign"></i></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-content"><div class="kpi-label">Commission Earned</div><div class="kpi-value">${AgentProApp.formatCurrency(totalCommission)}</div></div>
        <div class="kpi-icon sky"><i class="fa-solid fa-sack-dollar"></i></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-content"><div class="kpi-label">Renewals Completed</div><div class="kpi-value">${renewedCount} / ${data.renewals.length}</div></div>
        <div class="kpi-icon amber"><i class="fa-solid fa-rotate"></i></div>
      </div>
    `;

    // Render Renewals Table
    const rBody = document.getElementById('reportRenewalsBody');
    rBody.innerHTML = data.renewals.length
      ? data.renewals
          .map(
            (r) => `
          <tr>
            <td class="mono font-semibold">${AgentProApp.escapeHTML(r.id)}</td>
            <td class="mono">${AgentProApp.escapeHTML(r.policyId)}</td>
            <td>${AgentProApp.escapeHTML(r.clientName)}</td>
            <td>${AgentProApp.formatDate(r.dueDate)}</td>
            <td class="mono font-semibold">${AgentProApp.formatCurrency(r.amount)}</td>
            <td>${AgentProApp.statusBadge(r.status)}</td>
          </tr>`
          )
          .join('')
      : `<tr><td colspan="6" class="text-center text-muted" style="padding:18px;">No renewals in selected date range.</td></tr>`;

    if (typeof Chart === 'undefined') return;
    destroyCharts();

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // Monthly Client Acquisition
    const clientMonths = new Array(12).fill(0);
    data.clients.forEach((c) => {
      if (!c.createdAt) return;
      const m = new Date(c.createdAt + 'T00:00:00').getMonth();
      if (m >= 0 && m < 12) clientMonths[m]++;
    });
    charts.clientAcq = new Chart(document.getElementById('repClientAcqChart'), {
      type: 'bar',
      data: {
        labels: months,
        datasets: [{ label: 'New Clients', data: clientMonths, backgroundColor: '#1E40AF', borderRadius: 6 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: textCol } },
          y: { beginAtZero: true, ticks: { stepSize: 1, color: textCol }, grid: { color: gridCol } }
        }
      }
    });

    // Monthly Premium Collection
    const premMonths = new Array(12).fill(0);
    data.premiums.forEach((p) => {
      if (p.status !== 'Paid') return;
      const m = new Date((p.paymentDate || p.dueDate) + 'T00:00:00').getMonth();
      if (m >= 0 && m < 12) premMonths[m] += Number(p.amount || 0);
    });
    charts.premium = new Chart(document.getElementById('repPremiumChart'), {
      type: 'bar',
      data: {
        labels: months,
        datasets: [{ label: 'Collected (₹)', data: premMonths, backgroundColor: '#16A34A', borderRadius: 6 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: textCol } },
          y: {
            beginAtZero: true,
            grid: { color: gridCol },
            ticks: { color: textCol, callback: (v) => '₹' + (v >= 1000 ? v / 1000 + 'k' : v) }
          }
        }
      }
    });

    // Commission by Category
    const commMap = {};
    data.commissions.forEach((c) => {
      commMap[c.category] = (commMap[c.category] || 0) + Number(c.amount || 0);
    });
    charts.commission = new Chart(document.getElementById('repCommissionChart'), {
      type: 'doughnut',
      data: {
        labels: Object.keys(commMap).length ? Object.keys(commMap) : ['No Data'],
        datasets: [
          {
            data: Object.values(commMap).length ? Object.values(commMap) : [1],
            backgroundColor: ['#1E40AF', '#0EA5E9', '#16A34A', '#F59E0B'],
            borderWidth: 2,
            borderColor: isDark ? '#0F172A' : '#FFFFFF'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '60%',
        plugins: {
          legend: { position: 'bottom', labels: { color: textCol, boxWidth: 12 } }
        }
      }
    });

    // Policy Type Distribution
    const polMap = {};
    data.policies.forEach((p) => {
      polMap[p.type] = (polMap[p.type] || 0) + 1;
    });
    charts.policyDist = new Chart(document.getElementById('repPolicyDistChart'), {
      type: 'polarArea',
      data: {
        labels: Object.keys(polMap).length ? Object.keys(polMap) : ['No Data'],
        datasets: [
          {
            data: Object.values(polMap).length ? Object.values(polMap) : [1],
            backgroundColor: [
              'rgba(30,64,175,0.75)',
              'rgba(14,165,233,0.75)',
              'rgba(22,163,74,0.75)',
              'rgba(245,158,11,0.75)',
              'rgba(220,38,38,0.75)',
              'rgba(37,99,235,0.75)'
            ]
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: textCol, boxWidth: 12, font: { size: 11 } } }
        },
        scales: {
          r: { ticks: { display: false }, grid: { color: gridCol } }
        }
      }
    });
  }

  function exportReportPDF() {
    const data = getFilteredData();
    if (!window.jspdf || !window.jspdf.jsPDF) {
      AgentProApp.toast('PDF Fallback', 'Opening print dialog to save as PDF.', 'info');
      window.print();
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const state = AgentProStorage.getState();

    doc.setFontSize(18);
    doc.setTextColor(30, 64, 175);
    doc.text('AgentPro – Performance Report', 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(`Agent: ${state.settings.agentName} (${state.settings.agentCode})`, 14, 28);
    doc.text(`Generated: ${AgentProApp.formatDate(AgentProApp.todayISO())}`, 14, 34);

    const collected = data.premiums.filter((p) => p.status === 'Paid').reduce((s, p) => s + Number(p.amount || 0), 0);
    const commission = data.commissions.reduce((s, c) => s + Number(c.amount || 0), 0);

    doc.autoTable({
      startY: 42,
      head: [['Metric', 'Value']],
      body: [
        ['Total Clients', String(data.clients.length)],
        ['Total Policies', String(data.policies.length)],
        ['Premium Collected', `INR ${collected.toLocaleString('en-IN')}`],
        ['Commission Earned (Sample Rates)', `INR ${commission.toLocaleString('en-IN')}`],
        ['Renewals Tracked', String(data.renewals.length)]
      ],
      headStyles: { fillColor: [30, 64, 175] }
    });

    if (data.renewals.length) {
      doc.autoTable({
        startY: doc.lastAutoTable.finalY + 12,
        head: [['Renewal ID', 'Policy ID', 'Client', 'Due Date', 'Amount (INR)', 'Status']],
        body: data.renewals.map((r) => [r.id, r.policyId, r.clientName, r.dueDate, Number(r.amount).toLocaleString('en-IN'), r.status]),
        headStyles: { fillColor: [30, 64, 175] }
      });
    }

    doc.save(`agentpro-report-${AgentProApp.todayISO()}.pdf`);
    AgentProApp.toast('PDF Exported', 'Performance report downloaded.', 'success');
  }

  function bindEvents() {
    document.getElementById('applyReportFilterBtn')?.addEventListener('click', render);
    document.getElementById('resetReportFilterBtn')?.addEventListener('click', () => {
      document.getElementById('reportFromDate').value = '';
      document.getElementById('reportToDate').value = '';
      render();
    });
    document.getElementById('reportsPrintBtn')?.addEventListener('click', () => window.print());
    document.getElementById('reportsPdfBtn')?.addEventListener('click', exportReportPDF);
    document.getElementById('reportsCsvBtn')?.addEventListener('click', () => {
      const data = getFilteredData();
      AgentProApp.exportToCSV(
        'agentpro-performance-report.csv',
        ['Policy ID', 'Client Name', 'Plan Type', 'Premium Amount', 'Sum Assured', 'Start Date', 'Status'],
        data.policies.map((p) => [p.id, p.clientName, p.type, p.premiumAmount, p.sumAssured, p.startDate, p.status])
      );
    });
  }

  document.addEventListener('DOMContentLoaded', bindEvents);
  AgentProApp.registerModule('reports', { render });
})();
