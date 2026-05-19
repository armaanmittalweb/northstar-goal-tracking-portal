# Requirements Coverage Matrix

| BRD area | Implementation in this zip |
|---|---|
| Employee goal creation | Goal Sheet page with thrust area, title, description, UoM, formula, target, unit, deadline, weightage |
| Validation | Total weightage = 100%, min goal weightage = 10%, max 8 goals, target/deadline validation |
| Manager approval | L1 Approvals page with inline target/weightage editing, approve/lock, return for rework |
| Locking | Approved sheets become read-only for employees; Admin can unlock exception |
| Shared goals | Shared KPI Studio pushes linked KPI to selected employees, recipient weightage only, primary owner achievement sync |
| Quarterly updates | Quarterly Updates page allows actual, status, completion date, and note during active Q1-Q4 windows |
| Check-in schedule | Admin Cycle Setup controls Phase 1, Q1, Q2, Q3, Q4 windows |
| Manager check-ins | Planned vs Actual table plus structured comments and completion marker |
| Progress formulas | Min, Max, Timeline, Zero formulas implemented in `progressScore()` |
| Roles | Employee, Manager, Admin role-specific navigation and access controls |
| Achievement report | Reports page with CSV and Excel-compatible export |
| Completion dashboard | Admin and Manager dashboards show check-in completion |
| Audit trail | Audit Trail page logs changes, approvals, unlocks, exports, escalations, syncs |
| Entra ID bonus | Integrations page with simulated tenant/group-role mapping concept |
| Email and Teams bonus | Notification center and Teams card preview simulate messages and deep links |
| Escalations bonus | Configurable thresholds and scan-generated escalation log |
| Analytics bonus | QoQ trend, heatmap, goal distribution, manager effectiveness |
| Cost optimisation | Static SPA demo; production path can use static hosting plus serverless API and scheduled workers |
