# NorthStar Goals - Goal Setting and Tracking Portal

A polished, browser-based Goal Setting and Tracking Portal built for the BRD in the prompt. It demonstrates the full employee goal lifecycle: goal creation, validation, L1 approval and lock, shared departmental KPIs, quarterly achievement updates, structured manager check-ins, admin governance, audit trail, exports, escalations, analytics, and Microsoft Entra/Teams/email integration readiness.

## How to run

### Option 1: Open directly
Open `index.html` in a modern browser.

### Option 2: Serve locally
From this folder, run:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

No database, build step, package install, or internet access is required. Demo data is stored in browser `localStorage`; use **Reset Demo Data** inside the UI to restore the seeded scenario.

## Demo credentials / journeys

The UI includes a role switcher. For a hosted version, these credentials can be wired to real auth.

| Role | Demo user | Email | Password |
|---|---|---|---|
| Employee | Aisha Verma | employee@demo.local | demo123 |
| Manager | Rohan Mehta | manager@demo.local | demo123 |
| Admin / HR | Priya Nair | admin@demo.local | demo123 |

Additional seeded users are included for team dashboards and reports.

## Recommended demo path

1. **Employee journey**
   - Switch to **Employee - Kavya Shah** to see a draft sheet.
   - Add/edit goals in **Goal Sheet**.
   - Validation blocks submission unless total weightage equals 100%, each goal is at least 10%, and max goals is 8.
   - Submit the sheet to manager.

2. **Manager journey**
   - Switch to **Manager - Meera Sanyal**.
   - Open **L1 Approvals**.
   - Edit target/weightage inline, approve and lock, or return for rework.
   - Open **Check-ins** to add structured comments and mark quarterly conversations complete.

3. **Admin / HR journey**
   - Switch to **Admin - Priya Nair**.
   - Open **Cycle Setup** and change active period from Goal Setting to Q1 to demo quarterly achievement capture.
   - Use **Reports** to export CSV or Excel-compatible files.
   - Use **Audit Trail** to review post-lock changes.
   - Use **Escalations** to run rule-based escalation scans.
   - Use **Integrations** to view Microsoft Entra ID, Email, and Teams integration readiness.

## Implemented BRD coverage

### Phase 1 - Goal creation and approval

- Employee-facing goal sheet builder.
- Thrust Area, Goal Title, Description, UoM, Target, Deadline, and Weightage fields.
- UoM types: Numeric, %, Timeline, Zero-based.
- Scoring direction: Min/higher is better, Max/lower is better, Timeline, Zero.
- Validation rules:
  - total weightage must equal 100%;
  - minimum 10% per goal;
  - maximum 8 goals per employee;
  - target/deadline validation by UoM.
- L1 manager approval workflow.
- Manager inline edit of targets and weightage during approval.
- Return for rework with reason.
- Approval locks goal sheet.
- Admin unlock / force lock exception workflow.
- Shared departmental KPI push.
- Recipient shared KPI definition is read-only; weightage remains editable before submission.
- Primary owner achievement update syncs to linked goal sheets.

### Phase 2 - Achievement tracking and quarterly check-ins

- Quarterly achievement capture for Q1, Q2, Q3, and Q4/Annual.
- Active-window enforcement through Admin cycle setup.
- Goal-level actual achievement, status, completion date, and employee note.
- Status values: Not Started, On Track, Completed.
- Manager check-in module with Planned vs Actual table.
- Structured manager comments: summary, wins, blockers, support, and next action.
- Computed progress scores for tracking only:
  - Min: Achievement / Target;
  - Max: Target / Achievement;
  - Timeline: completion date vs deadline with late-day penalty in the demo;
  - Zero: 0 means 100%, non-zero means 0%.

### Reporting and governance

- Achievement report table.
- CSV export.
- Excel-compatible `.xls` export.
- Completion dashboard showing quarterly check-in completion.
- Audit trail with who, what, when, target type, after-lock flag, and change details.
- Admin exception unlock and post-lock audit events.

### Bonus features

- Microsoft Entra ID readiness screen with role mapping concept.
- Email and Teams notification simulation.
- Teams adaptive card preview with deep-link style action.
- Rule-based escalation module with thresholds and log.
- Analytics module:
  - QoQ progress trends;
  - heatmap;
  - goal distribution by thrust area and UoM;
  - manager effectiveness dashboard.

## Architecture

The included architecture diagram is available at:

`docs/architecture.svg`

The demo is intentionally static and low-cost for portability. The diagram also shows the production-ready path: static front end, API layer, relational datastore, append-only audit log, Graph/Teams integration, worker jobs, and CI/CD.

## File structure

```text
northstar-goal-tracking-portal/
  index.html
  package.json
  README.md
  assets/
    app.js
    styles.css
  docs/
    architecture.svg
    requirements-coverage.md
  data/
    demo-users.json
```

## Notes for productionization

- Replace localStorage with a backend API and database such as Azure SQL, PostgreSQL, or Cosmos DB.
- Use Microsoft Entra ID for authentication and group-based role assignment.
- Store audit events in an append-only table or immutable log store.
- Move escalation scans to a scheduled worker or serverless function.
- Add server-side validation mirroring the client rules.
- Add row-level authorization for employee, manager, and admin scopes.
- Add automated tests for approval locking, shared KPI sync, exports, and scoring formulas.
