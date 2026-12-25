# AgentPro – LIC Agent Management Portal

A modern, responsive, zero-backend SaaS dashboard built with **HTML5, CSS3, Vanilla JavaScript, Chart.js, Font Awesome, and Local Storage** for LIC insurance agents to manage clients, policies, premium collections, commissions, renewals, claims, leads, and business reports.

> **Disclaimer:** This is a frontend demonstration only. All names, phone numbers, emails, policies, and financial figures are fictional. Commission rates (Year 1: 25%, Year 2: 15%, Year 3–5: 10%, Renewal: 5%) are configurable sample project rates and **not verified current LIC commission rules**. Simulated authentication does not provide real security.

## Features

- **Dashboard Overview**: Dynamic KPI cards, monthly premium collection chart, policy distribution doughnut chart, recent transactions, upcoming premium due list, recent client registrations, and agent performance summary.
- **Client Management**: Full CRUD, search, category filter, CSV export, confirmation dialogs, and linked **Client Policy Portfolio** modal.
- **Policy Management**: Full CRUD, search, plan type & status filters, CSV export, and **local policy document uploads** (stored in browser Local Storage, max 350 KB/file).
- **Premium Tracking**: Summary KPIs, record payments, one-click mark as paid, search/filter by status, overdue badges, and CSV export.
- **Commission Calculator**: Configurable sample rates, live calculation breakdown, save/delete history, and CSV export.
- **Renewal Management**: Track upcoming, overdue, grace period, and renewed policies, update statuses, and send simulated email reminders (logged in the notification center).
- **Claims Management**: Register, view, edit, delete, and update claim statuses (`Submitted`, `Under Review`, `Approved`, `Rejected`, `Settled`) with CSV export.
- **Lead Management**: Prospect pipeline CRUD, status filtering, and one-click **Convert Lead to Client**.
- **Performance Reports**: Date range filters, 4 interactive Chart.js analytics charts, CSV export, printable report, and PDF export via jsPDF.
- **Settings & Bonus Features**: Dark/light mode toggle, global search, notification center, demo role switcher (`Agent`, `Manager`, `Admin`), JSON backup export, and demo data reset.
- **Auth Pages**: `login.html` and `register.html` with role selection and form validation (demo credentials: `agent@agentpro.demo`, `manager@agentpro.demo`, `admin@agentpro.demo` / password: `password123`).

## Running Locally

Open `index.html` or `login.html` directly in any modern browser, or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.