(function () {
  "use strict";

  var STORAGE_KEY = "northstar-goals-state-v1";
  var USER_KEY = "northstar-goals-current-user";
  var VIEW_KEY = "northstar-goals-current-view";
  var PERIOD_ORDER = ["goal", "q1", "q2", "q3", "q4"];
  var QUARTERS = ["q1", "q2", "q3", "q4"];
  var THRUST_AREAS = [
    "Revenue Growth",
    "Customer Experience",
    "Operational Excellence",
    "Risk and Compliance",
    "People Capability",
    "Digital Transformation",
    "Cost Optimisation",
    "Safety and Sustainability"
  ];
  var STATUS_OPTIONS = ["Not Started", "On Track", "Completed"];

  var app = document.getElementById("app");
  var modalRoot = document.getElementById("modal-root");
  var toastRoot = document.getElementById("toast-root");
  var state = loadState();
  var currentUserId = localStorage.getItem(USER_KEY) || "emp-aisha";
  var currentView = localStorage.getItem(VIEW_KEY) || "dashboard";

  function initialState() {
    return {
      version: 1,
      settings: {
        cycleName: "FY 2026 Goal Cycle",
        currentDate: "2026-05-16",
        activePeriod: "goal",
        lockDate: "2026-06-30",
        allowEmployeeSelfReset: false,
        windows: {
          goal: { label: "Phase 1 - Goal Setting", opens: "2026-05-01", closes: "2026-06-30", action: "Goal creation, submission, and L1 approval" },
          q1: { label: "Q1 Check-in", opens: "2026-07-01", closes: "2026-07-31", action: "Progress update - planned vs actual" },
          q2: { label: "Q2 Check-in", opens: "2026-10-01", closes: "2026-10-31", action: "Progress update - planned vs actual" },
          q3: { label: "Q3 Check-in", opens: "2027-01-01", closes: "2027-01-31", action: "Progress update - planned vs actual" },
          q4: { label: "Q4 / Annual", opens: "2027-03-01", closes: "2027-04-15", action: "Final achievement capture" }
        },
        escalationRules: {
          submissionDays: 7,
          approvalDays: 5,
          checkinDays: 5,
          hrEscalationDays: 10
        },
        integrations: {
          entraEnabled: true,
          emailEnabled: true,
          teamsEnabled: true,
          entraTenant: "contoso.onmicrosoft.com",
          hrMailbox: "hr-goals@contoso.example",
          teamsWebhookName: "GoalFlow Manager Alerts"
        }
      },
      ui: {
        managerCheckEmployeeId: "emp-aisha",
        managerCheckQuarter: "q1",
        reportQuarter: "q1",
        analyticsQuarter: "q1",
        auditSearch: "",
        reportSearch: "",
        teamFilter: "all"
      },
      users: [
        { id: "emp-aisha", name: "Aisha Verma", email: "employee@demo.local", password: "demo123", role: "Employee", title: "Relationship Manager", department: "Retail Banking", managerId: "mgr-rohan", location: "Mumbai", avatar: "AV", entraGroup: "Goals-Employees" },
        { id: "emp-neel", name: "Neel Rao", email: "neel.rao@demo.local", password: "demo123", role: "Employee", title: "Service Quality Lead", department: "Retail Banking", managerId: "mgr-rohan", location: "Pune", avatar: "NR", entraGroup: "Goals-Employees" },
        { id: "emp-zoya", name: "Zoya Khan", email: "zoya.khan@demo.local", password: "demo123", role: "Employee", title: "Branch Operations Analyst", department: "Retail Banking", managerId: "mgr-rohan", location: "Mumbai", avatar: "ZK", entraGroup: "Goals-Employees" },
        { id: "emp-isha", name: "Isha Menon", email: "isha.menon@demo.local", password: "demo123", role: "Employee", title: "Product Analyst", department: "Digital Banking", managerId: "mgr-meera", location: "Bengaluru", avatar: "IM", entraGroup: "Goals-Employees" },
        { id: "emp-arjun", name: "Arjun Pillai", email: "arjun.pillai@demo.local", password: "demo123", role: "Employee", title: "Automation Engineer", department: "Digital Banking", managerId: "mgr-meera", location: "Kochi", avatar: "AP", entraGroup: "Goals-Employees" },
        { id: "emp-kavya", name: "Kavya Shah", email: "kavya.shah@demo.local", password: "demo123", role: "Employee", title: "Risk Associate", department: "Risk and Compliance", managerId: "mgr-meera", location: "Ahmedabad", avatar: "KS", entraGroup: "Goals-Employees" },
        { id: "mgr-rohan", name: "Rohan Mehta", email: "manager@demo.local", password: "demo123", role: "Manager", title: "L1 Manager - Retail Banking", department: "Retail Banking", managerId: "admin-priya", location: "Mumbai", avatar: "RM", entraGroup: "Goals-Managers" },
        { id: "mgr-meera", name: "Meera Sanyal", email: "meera.sanyal@demo.local", password: "demo123", role: "Manager", title: "L1 Manager - Digital and Risk", department: "Digital Banking", managerId: "admin-priya", location: "Bengaluru", avatar: "MS", entraGroup: "Goals-Managers" },
        { id: "admin-priya", name: "Priya Nair", email: "admin@demo.local", password: "demo123", role: "Admin", title: "HR Performance Partner", department: "Human Resources", managerId: null, location: "Mumbai", avatar: "PN", entraGroup: "Goals-Admins" }
      ],
      sheets: {
        "emp-aisha": {
          id: "sheet-aisha", employeeId: "emp-aisha", status: "Approved", submittedAt: "2026-05-08T10:14:00", approvedAt: "2026-05-11T17:42:00", lockedAt: "2026-05-11T17:42:00", returnedReason: "", version: 4,
          goals: [
            goal("g-aisha-1", "Revenue Growth", "Grow priority portfolio revenue", "Increase priority client revenue through targeted relationship plans and cross-sell campaigns.", "Numeric", "min", 12500000, "INR", "2027-03-31", 30, false, null, null, { q1: ach(3100000, "On Track", "2026-07-20", "Early traction from top 25 accounts.") }),
            goal("g-aisha-2", "Customer Experience", "Lift NPS for managed clients", "Drive structured service recovery for detractor accounts and improve monthly feedback closure.", "%", "min", 78, "%", "2027-03-31", 20, false, null, null, { q1: ach(74, "On Track", "2026-07-22", "Detractor follow-up completed for 83 percent.") }),
            goal("g-aisha-3", "Risk and Compliance", "Zero critical compliance misses", "Maintain complete KYC hygiene and branch audit readiness across the managed portfolio.", "Zero-based", "zero", 0, "incidents", "2027-03-31", 20, false, null, null, { q1: ach(0, "Completed", "2026-07-29", "No critical observations.") }),
            goal("g-shared-nps-aisha", "Customer Experience", "Department NPS recovery sprint", "Shared KPI: improve NPS recovery closure for priority customers across Retail Banking.", "%", "min", 85, "%", "2027-03-31", 30, true, "sg-nps", "emp-aisha", { q1: ach(82, "On Track", "2026-07-28", "Primary owner update synced to linked sheets.") })
          ]
        },
        "emp-neel": {
          id: "sheet-neel", employeeId: "emp-neel", status: "Submitted", submittedAt: "2026-05-12T09:05:00", approvedAt: "", lockedAt: "", returnedReason: "", version: 2,
          goals: [
            goal("g-neel-1", "Operational Excellence", "Reduce complaint turnaround time", "Reduce average complaint TAT by redesigning triage and handoff rituals.", "Numeric", "max", 3, "days", "2027-03-31", 30, false, null, null, { q1: ach(3.4, "On Track", "2026-07-18", "TAT is improving after triage bot rollout.") }),
            goal("g-neel-2", "Customer Experience", "Improve first contact resolution", "Improve FCR through knowledge base upgrades and weekly quality huddles.", "%", "min", 82, "%", "2027-03-31", 25, false, null, null, { q1: ach(78, "On Track", "2026-07-19", "Knowledge base adoption at 70 percent.") }),
            goal("g-neel-3", "People Capability", "Certify service champions", "Certify 15 branch service champions by end of Q2.", "Timeline", "timeline", 15, "champions", "2026-10-31", 15, false, null, null, { q1: ach(7, "On Track", "2026-07-25", "Seven champions certified.") }),
            goal("g-shared-nps-neel", "Customer Experience", "Department NPS recovery sprint", "Shared KPI: improve NPS recovery closure for priority customers across Retail Banking.", "%", "min", 85, "%", "2027-03-31", 30, true, "sg-nps", "emp-aisha", { q1: ach(82, "On Track", "2026-07-28", "Synced from Aisha Verma.") })
          ]
        },
        "emp-zoya": {
          id: "sheet-zoya", employeeId: "emp-zoya", status: "Returned", submittedAt: "2026-05-10T13:28:00", approvedAt: "", lockedAt: "", returnedReason: "Please rebalance weightage to 100 percent and clarify the target for the training milestone.", version: 3,
          goals: [
            goal("g-zoya-1", "Operational Excellence", "Increase straight-through processing", "Improve account opening STP through error reduction and document checklist digitisation.", "%", "min", 88, "%", "2027-03-31", 35, false, null, null, {}),
            goal("g-zoya-2", "People Capability", "Complete branch operations masterclass", "Complete all mandatory operations learning modules and mentor two new joiners.", "Timeline", "timeline", 1, "milestone", "2026-10-31", 25, false, null, null, {}),
            goal("g-zoya-3", "Risk and Compliance", "Reduce reconciliation breaks", "Reduce monthly reconciliation breaks through daily exception review.", "Numeric", "max", 6, "breaks", "2027-03-31", 25, false, null, null, {})
          ]
        },
        "emp-isha": {
          id: "sheet-isha", employeeId: "emp-isha", status: "Approved", submittedAt: "2026-05-06T11:30:00", approvedAt: "2026-05-09T15:10:00", lockedAt: "2026-05-09T15:10:00", returnedReason: "", version: 4,
          goals: [
            goal("g-isha-1", "Digital Transformation", "Launch onboarding analytics cockpit", "Deliver a reusable funnel analytics cockpit for digital onboarding conversion and drop-off analysis.", "Timeline", "timeline", 1, "release", "2026-10-15", 30, false, null, null, { q1: ach(0.45, "On Track", "2026-07-26", "Discovery and dashboard IA completed.") }),
            goal("g-isha-2", "Revenue Growth", "Improve digital activation rate", "Improve funded-account activation through insight-led nudges and experiment design.", "%", "min", 62, "%", "2027-03-31", 30, false, null, null, { q1: ach(55, "On Track", "2026-07-24", "Two experiments live.") }),
            goal("g-isha-3", "Cost Optimisation", "Reduce manual MIS effort", "Automate weekly MIS packs and cut recurring analyst effort.", "Numeric", "max", 3, "hours/week", "2027-03-31", 20, false, null, null, { q1: ach(5, "On Track", "2026-07-23", "Prototype eliminated one manual file.") }),
            goal("g-shared-cloud-isha", "Digital Transformation", "Cloud migration enablement KPI", "Shared KPI: migrate priority reporting workloads to approved cloud workspace.", "%", "min", 80, "%", "2027-03-31", 20, true, "sg-cloud", "emp-arjun", { q1: ach(38, "On Track", "2026-07-29", "Synced from Arjun Pillai.") })
          ]
        },
        "emp-arjun": {
          id: "sheet-arjun", employeeId: "emp-arjun", status: "Approved", submittedAt: "2026-05-07T10:45:00", approvedAt: "2026-05-10T10:05:00", lockedAt: "2026-05-10T10:05:00", returnedReason: "", version: 4,
          goals: [
            goal("g-arjun-1", "Digital Transformation", "Automate exception workflow", "Automate back-office exception routing with auditable task states and SLA timers.", "Timeline", "timeline", 1, "release", "2026-12-15", 30, false, null, null, { q1: ach(0.35, "On Track", "2026-07-27", "SLA event model is complete.") }),
            goal("g-arjun-2", "Operational Excellence", "Improve workflow uptime", "Keep workflow services resilient during quarterly peak periods.", "%", "min", 99.5, "% uptime", "2027-03-31", 20, false, null, null, { q1: ach(99.1, "On Track", "2026-07-30", "One Sev-2 incident in July.") }),
            goal("g-arjun-3", "Cost Optimisation", "Reduce compute waste", "Reduce redundant compute consumption through scheduled shutdown and capacity policy.", "%", "min", 18, "% reduction", "2027-03-31", 20, false, null, null, { q1: ach(7, "On Track", "2026-07-22", "Initial policy saved 7 percent.") }),
            goal("g-shared-cloud-arjun", "Digital Transformation", "Cloud migration enablement KPI", "Shared KPI: migrate priority reporting workloads to approved cloud workspace.", "%", "min", 80, "%", "2027-03-31", 30, true, "sg-cloud", "emp-arjun", { q1: ach(38, "On Track", "2026-07-29", "Primary owner update synced to linked sheets.") })
          ]
        },
        "emp-kavya": {
          id: "sheet-kavya", employeeId: "emp-kavya", status: "Draft", submittedAt: "", approvedAt: "", lockedAt: "", returnedReason: "", version: 1,
          goals: [
            goal("g-kavya-1", "Risk and Compliance", "Reduce high-risk open observations", "Drive closure of open observations older than 60 days.", "Numeric", "max", 4, "open items", "2027-03-31", 40, false, null, null, {}),
            goal("g-kavya-2", "Safety and Sustainability", "Zero data privacy incidents", "Maintain zero preventable data privacy incidents in assigned reviews.", "Zero-based", "zero", 0, "incidents", "2027-03-31", 30, false, null, null, {})
          ]
        }
      },
      sharedGroups: [
        { id: "sg-nps", title: "Department NPS recovery sprint", createdBy: "mgr-rohan", createdAt: "2026-05-05T12:00:00", department: "Retail Banking", primaryOwnerId: "emp-aisha", linkedGoalIds: ["g-shared-nps-aisha", "g-shared-nps-neel"], target: 85, uom: "%", success: "min", description: "Improve NPS recovery closure for priority customers across Retail Banking." },
        { id: "sg-cloud", title: "Cloud migration enablement KPI", createdBy: "mgr-meera", createdAt: "2026-05-06T14:20:00", department: "Digital Banking", primaryOwnerId: "emp-arjun", linkedGoalIds: ["g-shared-cloud-arjun", "g-shared-cloud-isha"], target: 80, uom: "%", success: "min", description: "Migrate priority reporting workloads to approved cloud workspace." }
      ],
      checkins: [
        { id: "ci-aisha-q1", employeeId: "emp-aisha", managerId: "mgr-rohan", quarter: "q1", completedAt: "2026-07-30T11:25:00", structured: { summary: "Strong start on revenue and compliance. Keep pressure on NPS detractors.", wins: "Portfolio revenue is pacing well. Zero compliance misses.", blockers: "Customer service dependency for NPS recovery queues.", support: "Manager to secure weekly service queue review.", next: "Aisha to publish top detractor action list before Q2 begins." } },
        { id: "ci-isha-q1", employeeId: "emp-isha", managerId: "mgr-meera", quarter: "q1", completedAt: "2026-07-31T10:10:00", structured: { summary: "Good product progress. Activation needs sharper experiment learning loops.", wins: "Analytics IA completed and two activation experiments live.", blockers: "Data access lag for channel cohorts.", support: "Meera to unblock data mart access.", next: "Isha to bring experiment readout by 12 August." } }
      ],
      audit: [
        auditSeed("2026-05-11T17:42:00", "mgr-rohan", "Approved and locked goal sheet", "Goal Sheet", "sheet-aisha", "Aisha Verma goal sheet locked after validation.", false),
        auditSeed("2026-05-14T09:10:00", "admin-priya", "Admin unlocked locked goal sheet", "Goal Sheet", "sheet-aisha", "Exception approved for target correction request; sheet was relocked after review.", true),
        auditSeed("2026-05-14T09:16:00", "admin-priya", "Changed locked goal target", "Goal", "g-aisha-1", "Target changed from 12000000 to 12500000 with HR exception note.", true),
        auditSeed("2026-05-14T09:20:00", "mgr-rohan", "Relocked goal sheet", "Goal Sheet", "sheet-aisha", "Manager confirmed corrected target and relocked sheet.", true)
      ],
      notifications: [
        notificationSeed("n1", "emp-zoya", "Goals returned for rework", "Rohan asked you to clarify the training target and rebalance weightage to 100 percent.", "warn", "2026-05-11T09:10:00"),
        notificationSeed("n2", "mgr-rohan", "Neel Rao submitted goals", "A goal sheet is waiting in your approval queue.", "info", "2026-05-12T09:05:00"),
        notificationSeed("n3", "admin-priya", "Audit exception captured", "A locked goal target was changed with an HR exception note.", "info", "2026-05-14T09:16:00")
      ],
      escalations: [
        { id: "esc-1", createdAt: "2026-05-15T10:00:00", type: "Goal submission overdue", subjectUserId: "emp-kavya", managerId: "mgr-meera", level: "Employee", status: "Open", message: "Draft goal sheet remains unsubmitted after configured threshold." }
      ]
    };
  }

  function goal(id, thrustArea, title, description, uom, success, target, unit, deadline, weightage, shared, sharedGroupId, sharedPrimaryOwnerId, achievements) {
    return {
      id: id,
      thrustArea: thrustArea,
      title: title,
      description: description,
      uom: uom,
      success: success,
      target: target,
      unit: unit,
      deadline: deadline,
      weightage: weightage,
      shared: !!shared,
      sharedGroupId: sharedGroupId || null,
      sharedPrimaryOwnerId: sharedPrimaryOwnerId || null,
      achievements: achievements || {},
      createdAt: "2026-05-01T09:00:00",
      updatedAt: "2026-05-01T09:00:00"
    };
  }

  function ach(actual, status, updatedAt, comment) {
    return {
      actual: actual,
      status: status,
      updatedAt: updatedAt || "",
      comment: comment || "",
      completionDate: status === "Completed" ? updatedAt : ""
    };
  }

  function auditSeed(createdAt, actorId, action, targetType, targetId, details, afterLock) {
    return { id: "audit-" + Math.random().toString(36).slice(2), createdAt: createdAt, actorId: actorId, action: action, targetType: targetType, targetId: targetId, details: details, afterLock: !!afterLock, changes: [] };
  }

  function notificationSeed(id, userId, title, body, type, createdAt) {
    return { id: id, userId: userId, title: title, body: body, type: type || "info", createdAt: createdAt, read: false };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return initialState();
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1) return initialState();
      return parsed;
    } catch (error) {
      console.warn("State load failed", error);
      return initialState();
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function resetState() {
    state = initialState();
    currentUserId = "emp-aisha";
    currentView = "dashboard";
    localStorage.setItem(USER_KEY, currentUserId);
    localStorage.setItem(VIEW_KEY, currentView);
    saveState();
    toast("Demo data reset", "Seeded users, goals, shared KPIs, check-ins, and audit logs have been restored.", "info");
    render();
  }

  function id(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 9) + "-" + Date.now().toString(36).slice(-4);
  }

  function nowIso() {
    return state.settings.currentDate + "T" + new Date().toTimeString().slice(0, 8);
  }

  function todayDate() {
    return new Date(state.settings.currentDate + "T00:00:00");
  }

  function dateObj(value) {
    if (!value) return null;
    return new Date(String(value).slice(0, 10) + "T00:00:00");
  }

  function daysBetween(a, b) {
    var da = dateObj(a);
    var db = dateObj(b);
    if (!da || !db) return 0;
    return Math.round((db.getTime() - da.getTime()) / 86400000);
  }

  function formatDate(value) {
    if (!value) return "-";
    var d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }

  function formatDateTime(value) {
    if (!value) return "-";
    var d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function toNumber(value, fallback) {
    var n = Number(value);
    return Number.isFinite(n) ? n : (fallback == null ? 0 : fallback);
  }

  function currentUser() {
    return getUser(currentUserId) || state.users[0];
  }

  function getUser(userId) {
    return state.users.find(function (u) { return u.id === userId; });
  }

  function employees() {
    return state.users.filter(function (u) { return u.role === "Employee"; });
  }

  function managers() {
    return state.users.filter(function (u) { return u.role === "Manager"; });
  }

  function teamOf(managerId) {
    return employees().filter(function (u) { return u.managerId === managerId; });
  }

  function accessibleEmployees(user) {
    if (user.role === "Admin") return employees();
    if (user.role === "Manager") return teamOf(user.id);
    return [user];
  }

  function sheetOf(employeeId) {
    if (!state.sheets[employeeId]) {
      state.sheets[employeeId] = { id: "sheet-" + employeeId, employeeId: employeeId, status: "Draft", submittedAt: "", approvedAt: "", lockedAt: "", returnedReason: "", version: 1, goals: [] };
      saveState();
    }
    return state.sheets[employeeId];
  }

  function findGoal(goalId) {
    var employeeIds = Object.keys(state.sheets);
    for (var i = 0; i < employeeIds.length; i += 1) {
      var sheet = state.sheets[employeeIds[i]];
      var goal = sheet.goals.find(function (g) { return g.id === goalId; });
      if (goal) return { sheet: sheet, goal: goal };
    }
    return null;
  }

  function periodLabel(period) {
    return state.settings.windows[period] ? state.settings.windows[period].label : period.toUpperCase();
  }

  function activeQuarter() {
    return QUARTERS.indexOf(state.settings.activePeriod) >= 0 ? state.settings.activePeriod : "q1";
  }

  function quarterShort(period) {
    return { q1: "Q1", q2: "Q2", q3: "Q3", q4: "Q4" }[period] || "Goal";
  }

  function statusClass(status) {
    if (status === "Approved" || status === "Completed" || status === "Locked") return "good";
    if (status === "Submitted" || status === "On Track") return "info";
    if (status === "Returned" || status === "Draft" || status === "Not Started") return "warn";
    return "bad";
  }

  function sheetStats(sheet) {
    var total = sheet.goals.reduce(function (sum, goalItem) { return sum + toNumber(goalItem.weightage); }, 0);
    return { totalWeight: Math.round(total * 100) / 100, goalCount: sheet.goals.length, locked: !!sheet.lockedAt && sheet.status === "Approved" };
  }

  function validateSheet(sheet) {
    var errors = [];
    var stats = sheetStats(sheet);
    if (stats.goalCount === 0) errors.push("At least one goal is required before submission.");
    if (stats.goalCount > 8) errors.push("Maximum 8 goals are allowed per employee.");
    if (Math.abs(stats.totalWeight - 100) > 0.001) errors.push("Total weightage must equal 100 percent. Current total: " + stats.totalWeight + " percent.");
    sheet.goals.forEach(function (goalItem, index) {
      var label = "Goal " + (index + 1);
      if (!String(goalItem.title || "").trim()) errors.push(label + " needs a goal title.");
      if (!String(goalItem.thrustArea || "").trim()) errors.push(label + " needs a thrust area.");
      if (toNumber(goalItem.weightage) < 10) errors.push(label + " must have at least 10 percent weightage.");
      if (goalItem.uom === "Timeline") {
        if (!goalItem.deadline) errors.push(label + " needs a timeline deadline.");
      } else if (goalItem.uom === "Zero-based") {
        if (toNumber(goalItem.target) !== 0) errors.push(label + " must have a zero target for Zero-based UoM.");
      } else if (toNumber(goalItem.target) <= 0) {
        errors.push(label + " target must be greater than zero.");
      }
    });
    return { valid: errors.length === 0, errors: errors };
  }

  function canEmployeeEditSheet(sheet) {
    return currentUser().role === "Employee" && currentUser().id === sheet.employeeId && (sheet.status === "Draft" || sheet.status === "Returned");
  }

  function canEditGoalField(sheet, goalItem, field) {
    var user = currentUser();
    if (user.role === "Admin") return true;
    if (user.role !== "Employee") return false;
    if (!canEmployeeEditSheet(sheet)) return false;
    if (goalItem.shared && field !== "weightage") return false;
    return true;
  }

  function targetDisplay(goalItem) {
    if (goalItem.uom === "Timeline") return "Complete by " + formatDate(goalItem.deadline);
    if (goalItem.uom === "Zero-based") return "0 " + (goalItem.unit || "incidents");
    return niceNumber(goalItem.target) + (goalItem.unit ? " " + goalItem.unit : "");
  }

  function niceNumber(value) {
    var n = Number(value);
    if (!Number.isFinite(n)) return escapeHtml(value);
    return n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  }

  function achievement(goalItem, quarter) {
    if (!goalItem.achievements) goalItem.achievements = {};
    if (!goalItem.achievements[quarter]) goalItem.achievements[quarter] = { actual: "", status: "Not Started", updatedAt: "", comment: "", completionDate: "" };
    return goalItem.achievements[quarter];
  }

  function progressScore(goalItem, quarter) {
    var a = achievement(goalItem, quarter);
    var actual = toNumber(a.actual, NaN);
    var target = toNumber(goalItem.target, NaN);
    var raw = null;
    var note = "No update yet";

    if (goalItem.uom === "Zero-based" || goalItem.success === "zero") {
      if (a.actual === "" || a.actual == null) return { score: null, raw: null, note: note };
      raw = actual === 0 ? 100 : 0;
      note = actual === 0 ? "Zero incidents achieved" : "Non-zero incidents recorded";
    } else if (goalItem.uom === "Timeline" || goalItem.success === "timeline") {
      if (!a.completionDate && a.status !== "Completed") {
        if (a.actual !== "" && Number.isFinite(actual)) {
          raw = clamp(actual * 100, 0, 100);
          note = "Milestone progress captured";
        } else {
          return { score: null, raw: null, note: note };
        }
      } else {
        var completion = dateObj(a.completionDate || a.updatedAt || state.settings.currentDate);
        var deadline = dateObj(goalItem.deadline);
        if (!completion || !deadline) return { score: null, raw: null, note: "Missing completion date or deadline" };
        var lateDays = Math.max(0, Math.round((completion.getTime() - deadline.getTime()) / 86400000));
        raw = lateDays <= 0 ? 100 : Math.max(0, 100 - lateDays * 5);
        note = lateDays <= 0 ? "Completed on or before deadline" : lateDays + " days late";
      }
    } else if (goalItem.success === "max") {
      if (!Number.isFinite(actual) || !Number.isFinite(target) || actual <= 0) return { score: null, raw: null, note: note };
      raw = (target / actual) * 100;
      note = "Lower is better: target divided by achievement";
    } else {
      if (!Number.isFinite(actual) || !Number.isFinite(target) || target <= 0) return { score: null, raw: null, note: note };
      raw = (actual / target) * 100;
      note = "Higher is better: achievement divided by target";
    }
    return { score: Math.round(raw), raw: raw, note: note };
  }

  function averageProgressForEmployee(employeeId, quarter) {
    var sheet = sheetOf(employeeId);
    var weighted = 0;
    var weightSeen = 0;
    sheet.goals.forEach(function (goalItem) {
      var score = progressScore(goalItem, quarter).score;
      if (score != null) {
        var w = toNumber(goalItem.weightage);
        weighted += Math.min(score, 150) * w;
        weightSeen += w;
      }
    });
    if (!weightSeen) return null;
    return Math.round(weighted / weightSeen);
  }

  function completionForQuarter(employeeId, quarter) {
    return state.checkins.find(function (ci) { return ci.employeeId === employeeId && ci.quarter === quarter && ci.completedAt; });
  }

  function toast(title, copy, type) {
    var node = document.createElement("div");
    node.className = "toast";
    node.innerHTML = "<div class='toast-title'>" + escapeHtml(title) + "</div><div class='toast-copy'>" + escapeHtml(copy || "") + "</div>";
    toastRoot.appendChild(node);
    setTimeout(function () {
      node.style.opacity = "0";
      node.style.transform = "translateY(8px)";
      setTimeout(function () { node.remove(); }, 200);
    }, 4200);
  }

  function addNotification(userId, title, body, type) {
    state.notifications.unshift({ id: id("note"), userId: userId, title: title, body: body, type: type || "info", createdAt: nowIso(), read: false });
  }

  function addAudit(action, targetType, targetId, details, afterLock, changes) {
    state.audit.unshift({ id: id("audit"), createdAt: nowIso(), actorId: currentUser().id, action: action, targetType: targetType, targetId: targetId, details: details || "", afterLock: !!afterLock, changes: changes || [] });
  }

  function render() {
    var user = currentUser();
    var nav = navItemsFor(user.role);
    if (!nav.some(function (item) { return item.key === currentView; })) currentView = "dashboard";
    localStorage.setItem(VIEW_KEY, currentView);
    localStorage.setItem(USER_KEY, currentUserId);
    app.innerHTML = "<div class='app-shell'>" + renderSidebar(user, nav) + "<main class='main'>" + renderTopbar(user) + renderView(user) + "<div class='footer-note'>NorthStar Goals is a local demo portal. Data persists in your browser localStorage until you use Reset Demo Data.</div></main></div>";
  }

  function navItemsFor(role) {
    if (role === "Employee") {
      return [
        { key: "dashboard", label: "My Dashboard", icon: "DB" },
        { key: "goalSheet", label: "Goal Sheet", icon: "GS" },
        { key: "checkins", label: "Quarterly Updates", icon: "QU" },
        { key: "reports", label: "My Report", icon: "RP" },
        { key: "notifications", label: "Notifications", icon: "NT" }
      ];
    }
    if (role === "Manager") {
      return [
        { key: "dashboard", label: "Team Command", icon: "TC" },
        { key: "approvals", label: "L1 Approvals", icon: "AP" },
        { key: "checkins", label: "Check-ins", icon: "CI" },
        { key: "sharedKpi", label: "Shared KPI", icon: "SK" },
        { key: "analytics", label: "Analytics", icon: "AN" },
        { key: "reports", label: "Reports", icon: "RP" },
        { key: "notifications", label: "Notifications", icon: "NT" }
      ];
    }
    return [
      { key: "dashboard", label: "HR Control Tower", icon: "CT" },
      { key: "cycle", label: "Cycle Setup", icon: "CY" },
      { key: "sharedKpi", label: "Shared KPI", icon: "SK" },
      { key: "reports", label: "Reports", icon: "RP" },
      { key: "audit", label: "Audit Trail", icon: "AT" },
      { key: "escalations", label: "Escalations", icon: "ES" },
      { key: "analytics", label: "Analytics", icon: "AN" },
      { key: "integrations", label: "Integrations", icon: "IN" },
      { key: "notifications", label: "Notifications", icon: "NT" }
    ];
  }

  function renderSidebar(user, nav) {
    var usersHtml = state.users.map(function (u) {
      return "<option value='" + escapeHtml(u.id) + "'" + (u.id === user.id ? " selected" : "") + ">" + escapeHtml(u.role + " - " + u.name) + "</option>";
    }).join("");
    var navHtml = nav.map(function (item) {
      return "<button class='nav-btn " + (currentView === item.key ? "active" : "") + "' onclick=\"Portal.setView('" + item.key + "')\"><span class='nav-icon'>" + item.icon + "</span><span>" + escapeHtml(item.label) + "</span></button>";
    }).join("");
    var periodControl = user.role === "Admin" ? "<div style='margin-top:12px'><label class='label'>Admin active window</label><select class='select' onchange='Portal.updateSetting(\"activePeriod\", this.value)'>" + PERIOD_ORDER.map(function (p) { return "<option value='" + p + "'" + (state.settings.activePeriod === p ? " selected" : "") + ">" + escapeHtml(periodLabel(p)) + "</option>"; }).join("") + "</select><div class='help-text'>Switch windows to demo Q1-Q4 update enforcement.</div></div>" : "";
    return "<aside class='sidebar'>" +
      "<div class='brand-block'><div class='logo-mark'><span>N</span></div><div><div class='brand-title'>NorthStar Goals</div><div class='brand-subtitle'>Alignment, check-ins, governance</div></div></div>" +
      "<div class='persona-panel'><div class='avatar-row'><div class='avatar'>" + escapeHtml(user.avatar) + "</div><div><div class='avatar-name'>" + escapeHtml(user.name) + "</div><div class='avatar-meta'>" + escapeHtml(user.title) + "</div></div></div>" +
      "<label class='label'>Switch demo journey</label><select class='select' onchange='Portal.switchUser(this.value)'>" + usersHtml + "</select>" + periodControl + "</div>" +
      "<nav class='nav-stack'>" + navHtml + "</nav>" +
      "<div class='sidebar-footer'><strong>Demo credentials</strong><br>Employee: employee@demo.local / demo123<br>Manager: manager@demo.local / demo123<br>Admin: admin@demo.local / demo123<br><br>Tip: Admin can switch the active window to Q1, Q2, Q3, or Q4 for check-in demos.</div>" +
      "</aside>";
  }

  function renderTopbar(user) {
    var title = pageTitle();
    var active = state.settings.windows[state.settings.activePeriod];
    var unread = state.notifications.filter(function (n) { return (n.userId === user.id || user.role === "Admin") && !n.read; }).length;
    return "<div class='topbar'><div><div class='breadcrumb'>" + escapeHtml(state.settings.cycleName) + " / " + escapeHtml(user.role) + " journey</div><h1 class='page-title'>" + escapeHtml(title.main) + " <span class='accent'>" + escapeHtml(title.accent) + "</span></h1></div>" +
      "<div class='top-actions'><span class='period-pill'>Window: " + escapeHtml(active.label) + "</span><span class='role-pill'>" + escapeHtml(user.role) + "</span><span class='period-pill'>Demo date: " + formatDate(state.settings.currentDate) + "</span>" +
      "<button class='btn secondary small' onclick=\"Portal.setView('notifications')\">Notifications " + (unread ? "(" + unread + ")" : "") + "</button><button class='btn ghost small' onclick='Portal.resetState()'>Reset Demo Data</button></div></div>";
  }

  function pageTitle() {
    var map = {
      dashboard: { main: "GoalFlow", accent: "Command Center" },
      goalSheet: { main: "My", accent: "Goal Sheet" },
      checkins: { main: "Quarterly", accent: "Check-ins" },
      approvals: { main: "L1", accent: "Approvals" },
      sharedKpi: { main: "Shared", accent: "KPI Studio" },
      reports: { main: "Achievement", accent: "Reports" },
      audit: { main: "Audit", accent: "Trail" },
      cycle: { main: "Cycle", accent: "Setup" },
      escalations: { main: "Escalation", accent: "Rules" },
      analytics: { main: "Goal", accent: "Analytics" },
      integrations: { main: "Microsoft", accent: "Integrations" },
      notifications: { main: "Notification", accent: "Center" }
    };
    return map[currentView] || map.dashboard;
  }

  function renderView(user) {
    if (currentView === "dashboard") return renderDashboard(user);
    if (currentView === "goalSheet") return renderGoalSheetPage(user.id);
    if (currentView === "checkins") return renderCheckins(user);
    if (currentView === "approvals") return renderApprovals(user);
    if (currentView === "sharedKpi") return renderSharedKpi(user);
    if (currentView === "reports") return renderReports(user);
    if (currentView === "audit") return renderAudit(user);
    if (currentView === "cycle") return renderCycle(user);
    if (currentView === "escalations") return renderEscalations(user);
    if (currentView === "analytics") return renderAnalytics(user);
    if (currentView === "integrations") return renderIntegrations(user);
    if (currentView === "notifications") return renderNotifications(user);
    return renderDashboard(user);
  }

  function renderDashboard(user) {
    if (user.role === "Employee") return renderEmployeeDashboard(user);
    if (user.role === "Manager") return renderManagerDashboard(user);
    return renderAdminDashboard(user);
  }

  function renderEmployeeDashboard(user) {
    var sheet = sheetOf(user.id);
    var stats = sheetStats(sheet);
    var validation = validateSheet(sheet);
    var q = activeQuarter();
    var avg = averageProgressForEmployee(user.id, q);
    var manager = getUser(user.managerId);
    var checkin = completionForQuarter(user.id, q);
    var nextAction = employeeNextAction(sheet);
    return "<section class='grid main-layout'>" +
      "<div class='grid'>" +
        "<div class='hero-card'><div class='hero-content'><div class='hero-eyebrow'>Employee workspace</div><h2 class='hero-title'>Connect your goals to business priorities and keep every check-in audit-ready.</h2><p class='hero-copy'>Create a weighted goal sheet, submit it to your L1 manager, then capture quarterly achievements only inside the active window. Locked goals remain view-only unless HR unlocks an exception.</p><div class='hero-actions'><button class='btn' onclick=\"Portal.setView('goalSheet')\">Open Goal Sheet</button><button class='btn secondary' onclick=\"Portal.setView('checkins')\">Update Achievements</button></div></div></div>" +
        "<div class='grid four'>" +
          metric("Sheet Status", sheet.status, sheet.lockedAt ? "Locked on " + formatDate(sheet.lockedAt) : "Manager: " + (manager ? manager.name : "-"), statusClass(sheet.status)) +
          metric("Weightage", stats.totalWeight + "%", validation.valid ? "Ready for approval" : validation.errors[0] || "Needs review", validation.valid ? "good" : "warn") +
          metric("Goals", String(stats.goalCount) + "/8", "Minimum 10 percent per goal", stats.goalCount <= 8 ? "info" : "bad") +
          metric(quarterShort(q) + " Progress", avg == null ? "-" : avg + "%", checkin ? "Manager check-in completed" : "Awaiting check-in", checkin ? "good" : "info") +
        "</div>" +
        renderGoalSnapshot(user.id, q) +
      "</div>" +
      "<aside class='grid'>" +
        "<div class='card'><div class='section-head'><div><h3 class='section-title'>Next best action</h3><p class='section-copy'>The portal guides your workflow based on status and active schedule.</p></div></div>" + nextAction + "</div>" +
        renderScheduleCard() +
        renderNotificationsMini(user) +
      "</aside>" +
    "</section>";
  }

  function employeeNextAction(sheet) {
    var validation = validateSheet(sheet);
    if (state.settings.activePeriod === "goal") {
      if (sheet.status === "Draft" || sheet.status === "Returned") {
        var message = sheet.status === "Returned" ? "Your manager returned the sheet. Fix the comments and resubmit." : "Finish your draft and submit it for L1 approval.";
        return "<div class='warning-box'><strong>Goal setting window is open.</strong><br>" + escapeHtml(message) + "</div><div style='margin-top:12px'>" + (validation.valid ? "<button class='btn wide' onclick='Portal.submitGoalSheet()'>Submit to Manager</button>" : "<button class='btn wide secondary' onclick=\"Portal.setView('goalSheet')\">Resolve " + validation.errors.length + " validation issue(s)</button>") + "</div>";
      }
      if (sheet.status === "Submitted") return "<div class='info-box'><strong>Submitted for approval.</strong><br>Your L1 manager can edit targets or weightage inline, approve, or return for rework.</div>";
      return "<div class='success-box'><strong>Goal sheet locked.</strong><br>Achievements can be captured during quarterly windows only.</div>";
    }
    return "<div class='info-box'><strong>" + escapeHtml(periodLabel(state.settings.activePeriod)) + " is active.</strong><br>Capture actual achievement and status for each goal. Shared KPI actuals are synced from the primary owner.</div><div style='margin-top:12px'><button class='btn wide' onclick=\"Portal.setView('checkins')\">Open quarterly update</button></div>";
  }

  function renderManagerDashboard(user) {
    var team = teamOf(user.id);
    var submitted = team.filter(function (e) { return sheetOf(e.id).status === "Submitted"; }).length;
    var approved = team.filter(function (e) { return sheetOf(e.id).status === "Approved"; }).length;
    var returned = team.filter(function (e) { return sheetOf(e.id).status === "Returned"; }).length;
    var q = activeQuarter();
    var completed = team.filter(function (e) { return completionForQuarter(e.id, q); }).length;
    var avg = averageOf(team.map(function (e) { return averageProgressForEmployee(e.id, q); }));
    return "<section class='grid'>" +
      "<div class='hero-card'><div class='hero-content'><div class='hero-eyebrow'>L1 manager command</div><h2 class='hero-title'>Review goals faster, run richer check-ins, and keep accountability visible.</h2><p class='hero-copy'>Your queue highlights submitted sheets, validation gaps, check-in completion, shared KPI ownership, and team progress in one operating cockpit.</p><div class='hero-actions'><button class='btn' onclick=\"Portal.setView('approvals')\">Review Approval Queue</button><button class='btn secondary' onclick=\"Portal.setView('checkins')\">Open Check-in Board</button></div></div></div>" +
      "<div class='grid four'>" +
        metric("Pending Approval", submitted, "Goal sheets awaiting L1 action", submitted ? "warn" : "good") +
        metric("Approved Sheets", approved + "/" + team.length, "Locked and audit-ready", "good") +
        metric("Returned", returned, "Require employee rework", returned ? "warn" : "info") +
        metric(quarterShort(q) + " Check-ins", completed + "/" + team.length, avg == null ? "Progress unavailable" : "Avg progress " + avg + "%", completed === team.length ? "good" : "info") +
      "</div>" +
      "<div class='grid two'>" + renderManagerTeamBoard(user, team, q) + renderManagerActionPanel(user, team, q) + "</div>" +
    "</section>";
  }

  function renderManagerTeamBoard(user, team, q) {
    var cols = ["Draft", "Submitted", "Approved"];
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>Team goal board</h3><p class='section-copy'>Goal sheets grouped by lifecycle status.</p></div></div><div class='kanban'>";
    cols.forEach(function (status) {
      var group = team.filter(function (e) {
        var s = sheetOf(e.id).status;
        if (status === "Draft") return s === "Draft" || s === "Returned";
        return s === status;
      });
      html += "<div class='kanban-col'><div class='kanban-title'><span>" + status + "</span><span>" + group.length + "</span></div>";
      if (!group.length) html += "<div class='empty-state'><strong>No employees</strong>Nothing in this lane.</div>";
      group.forEach(function (employee) {
        var sheet = sheetOf(employee.id);
        var avg = averageProgressForEmployee(employee.id, q);
        html += "<div class='person-row' style='grid-template-columns:auto 1fr; margin-bottom:10px'><div class='mini-avatar'>" + escapeHtml(employee.avatar) + "</div><div><div class='person-name'>" + escapeHtml(employee.name) + "</div><div class='person-meta'>" + escapeHtml(sheet.status) + " | " + sheetStats(sheet).totalWeight + "% weight | " + (avg == null ? "No progress" : avg + "% progress") + "</div></div></div>";
      });
      html += "</div>";
    });
    html += "</div></div>";
    return html;
  }

  function renderManagerActionPanel(user, team, q) {
    var pending = team.filter(function (e) { return sheetOf(e.id).status === "Submitted"; });
    var missingCheckins = team.filter(function (e) { return !completionForQuarter(e.id, q); });
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>Action radar</h3><p class='section-copy'>High impact next actions across approvals and quarterly conversations.</p></div></div>";
    html += "<div class='person-list'>";
    if (!pending.length && !missingCheckins.length) html += "<div class='success-box'>All immediate manager actions are complete for the active window.</div>";
    pending.forEach(function (e) {
      html += "<div class='person-row'><div class='mini-avatar'>" + escapeHtml(e.avatar) + "</div><div><div class='person-name'>Approve " + escapeHtml(e.name) + "</div><div class='person-meta'>Submitted " + formatDate(sheetOf(e.id).submittedAt) + "</div></div><button class='btn small' onclick=\"Portal.setView('approvals')\">Open</button></div>";
    });
    missingCheckins.slice(0, 4).forEach(function (e) {
      html += "<div class='person-row'><div class='mini-avatar'>" + escapeHtml(e.avatar) + "</div><div><div class='person-name'>Check-in pending: " + escapeHtml(e.name) + "</div><div class='person-meta'>" + escapeHtml(quarterShort(q)) + " structured comment not completed</div></div><button class='btn secondary small' onclick=\"Portal.openManagerCheckin('" + e.id + "','" + q + "')\">Discuss</button></div>";
    });
    html += "</div></div>";
    return html;
  }

  function renderAdminDashboard(user) {
    var allEmployees = employees();
    var q = activeQuarter();
    var submitted = allEmployees.filter(function (e) { return sheetOf(e.id).status === "Submitted"; }).length;
    var approved = allEmployees.filter(function (e) { return sheetOf(e.id).status === "Approved"; }).length;
    var lockedEdits = state.audit.filter(function (a) { return a.afterLock; }).length;
    var checkinCompleted = allEmployees.filter(function (e) { return completionForQuarter(e.id, q); }).length;
    var completionRate = Math.round((checkinCompleted / allEmployees.length) * 100);
    return "<section class='grid'>" +
      "<div class='hero-card'><div class='hero-content'><div class='hero-eyebrow'>Admin and HR control tower</div><h2 class='hero-title'>Govern the full goal lifecycle with cycle controls, exception unlocks, reporting, and audit visibility.</h2><p class='hero-copy'>The demo includes cycle window enforcement, admin unlock, exportable achievement reports, escalation rules, simulated Microsoft Entra ID mapping, and Teams/email notifications.</p><div class='hero-actions'><button class='btn' onclick=\"Portal.setView('reports')\">Open Achievement Report</button><button class='btn secondary' onclick=\"Portal.setView('audit')\">Review Audit Trail</button></div></div></div>" +
      "<div class='grid four'>" +
        metric("Approved", approved + "/" + allEmployees.length, "Locked goal sheets", "good") +
        metric("Awaiting L1", submitted, "Submitted but not approved", submitted ? "warn" : "good") +
        metric(quarterShort(q) + " completion", completionRate + "%", checkinCompleted + " of " + allEmployees.length + " check-ins complete", completionRate > 70 ? "good" : "info") +
        metric("Locked edits", lockedEdits, "Audit entries after lock", lockedEdits ? "warn" : "good") +
      "</div>" +
      "<div class='grid two'>" + renderCompletionDashboard(q) + renderOrgHierarchyCard() + "</div>" +
      "<div class='grid two'>" + renderEscalationMini() + renderAuditMini() + "</div>" +
    "</section>";
  }

  function metric(label, value, sub, tone) {
    return "<div class='metric-card'><div class='metric-label'>" + escapeHtml(label) + "</div><div class='metric-value " + (String(value).length > 8 ? "smallish" : "") + "'>" + escapeHtml(value) + "</div><div class='metric-sub'>" + escapeHtml(sub || "") + "</div></div>";
  }

  function averageOf(values) {
    var nums = values.filter(function (v) { return v != null && Number.isFinite(v); });
    if (!nums.length) return null;
    return Math.round(nums.reduce(function (a, b) { return a + b; }, 0) / nums.length);
  }

  function renderScheduleCard() {
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>Quarterly schedule</h3><p class='section-copy'>The active window controls who can capture which data.</p></div></div><div class='timeline'>";
    PERIOD_ORDER.forEach(function (p, index) {
      var w = state.settings.windows[p];
      var cls = state.settings.activePeriod === p ? " active" : "";
      html += "<div class='timeline-item" + cls + "'><div class='timeline-dot'>" + (index + 1) + "</div><div class='timeline-main'><div class='timeline-title'>" + escapeHtml(w.label) + "</div><div class='timeline-meta'>" + formatDate(w.opens) + " to " + formatDate(w.closes) + " | " + escapeHtml(w.action) + "</div></div><span class='status-pill " + (state.settings.activePeriod === p ? "info" : "") + "'>" + (state.settings.activePeriod === p ? "Active" : "Scheduled") + "</span></div>";
    });
    html += "</div></div>";
    return html;
  }

  function renderNotificationsMini(user) {
    var notes = state.notifications.filter(function (n) { return n.userId === user.id; }).slice(0, 4);
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>Recent alerts</h3><p class='section-copy'>Notifications generated by submissions, approvals, escalations, and integrations.</p></div></div>";
    if (!notes.length) return html + "<div class='empty-state'><strong>No alerts</strong>You are all caught up.</div></div>";
    html += "<div class='person-list'>";
    notes.forEach(function (n) {
      html += "<div class='person-row' style='grid-template-columns:1fr auto'><div><div class='person-name'>" + escapeHtml(n.title) + "</div><div class='person-meta'>" + escapeHtml(n.body) + "</div></div><span class='micro-pill " + statusClass(n.type === "warn" ? "Draft" : "Submitted") + "'>" + formatDate(n.createdAt) + "</span></div>";
    });
    html += "</div></div>";
    return html;
  }

  function renderGoalSnapshot(employeeId, q) {
    var employee = getUser(employeeId);
    var sheet = sheetOf(employeeId);
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>Goal snapshot</h3><p class='section-copy'>Planned targets, actuals, and progress score are shown for " + escapeHtml(quarterShort(q)) + ". Scores are for tracking only and are not ratings.</p></div><button class='btn secondary small' onclick=\"Portal.setView('goalSheet')\">View details</button></div>";
    if (!sheet.goals.length) return html + "<div class='empty-state'><strong>No goals yet</strong>Add up to 8 goals and assign weightage.</div></div>";
    html += "<div class='table-wrap'><table><thead><tr><th>Goal</th><th>Thrust Area</th><th>Target</th><th>Weight</th><th>" + escapeHtml(quarterShort(q)) + " Actual</th><th>Status</th><th>Score</th></tr></thead><tbody>";
    sheet.goals.forEach(function (goalItem) {
      var a = achievement(goalItem, q);
      var score = progressScore(goalItem, q);
      html += "<tr><td><strong>" + escapeHtml(goalItem.title) + "</strong><div class='person-meta'>" + escapeHtml(goalItem.description) + "</div>" + sharedBadge(goalItem, employeeId) + "</td><td>" + escapeHtml(goalItem.thrustArea) + "</td><td>" + escapeHtml(targetDisplay(goalItem)) + "</td><td>" + escapeHtml(goalItem.weightage) + "%</td><td>" + (a.actual === "" ? "-" : escapeHtml(niceNumber(a.actual) + (goalItem.uom === "%" ? "%" : ""))) + "</td><td><span class='status-pill " + statusClass(a.status) + "'>" + escapeHtml(a.status) + "</span></td><td>" + progressRing(score.score) + "<div class='help-text'>" + escapeHtml(score.note) + "</div></td></tr>";
    });
    html += "</tbody></table></div></div>";
    return html;
  }

  function sharedBadge(goalItem, employeeId) {
    if (!goalItem.shared) return "";
    var primary = getUser(goalItem.sharedPrimaryOwnerId);
    var own = goalItem.sharedPrimaryOwnerId === employeeId;
    return "<div style='margin-top:8px'><span class='micro-pill info'>Shared KPI</span> <span class='micro-pill " + (own ? "good" : "info") + "'>" + (own ? "Primary owner" : "Synced from " + escapeHtml(primary ? primary.name : "owner")) + "</span></div>";
  }

  function progressRing(score) {
    if (score == null) return "<div class='progress-ring' style='--value:0'><span>-</span></div>";
    var value = clamp(score, 0, 100);
    return "<div class='progress-ring' style='--value:" + value + "'><span>" + escapeHtml(score) + "%</span></div>";
  }

  function renderGoalSheetPage(employeeId) {
    var user = currentUser();
    if (user.role !== "Employee" && user.role !== "Admin") return permissionCard("Only employees and admins can open this page directly.");
    var targetEmployeeId = user.role === "Admin" ? (state.ui.adminGoalEmployeeId || employees()[0].id) : employeeId;
    var selector = user.role === "Admin" ? "<div class='card'><label class='label'>Admin view employee sheet</label><select class='select' onchange='Portal.setUi(\"adminGoalEmployeeId\", this.value)'>" + employees().map(function (e) { return "<option value='" + e.id + "'" + (targetEmployeeId === e.id ? " selected" : "") + ">" + escapeHtml(e.name + " - " + e.department) + "</option>"; }).join("") + "</select></div>" : "";
    return "<section class='grid'>" + selector + renderGoalEditor(targetEmployeeId, user.role === "Admin") + "</section>";
  }

  function renderGoalEditor(employeeId, adminMode) {
    var employee = getUser(employeeId);
    var sheet = sheetOf(employeeId);
    var stats = sheetStats(sheet);
    var validation = validateSheet(sheet);
    var editable = adminMode || canEmployeeEditSheet(sheet);
    var totalClass = stats.totalWeight === 100 ? "good" : stats.totalWeight > 100 ? "bad" : "warn";
    var errorsHtml = validation.valid ? "<div class='success-box'>All validation rules pass: total weightage is 100 percent, each goal is at least 10 percent, and goal count is within the maximum of 8.</div>" : "<div class='error-box'><strong>Validation blockers</strong><br>" + validation.errors.map(escapeHtml).join("<br>") + "</div>";
    var buttonHtml = "";
    if (!adminMode) {
      if (sheet.status === "Draft" || sheet.status === "Returned") {
        buttonHtml += "<button class='btn secondary' onclick='Portal.addGoal()'>Add Goal</button>";
        buttonHtml += "<button class='btn' onclick='Portal.submitGoalSheet()'>Submit to Manager</button>";
      } else if (sheet.status === "Submitted") {
        buttonHtml += "<span class='status-pill info'>Submitted to manager on " + formatDate(sheet.submittedAt) + "</span>";
      } else {
        buttonHtml += "<span class='status-pill good'>Locked after approval on " + formatDate(sheet.approvedAt) + "</span>";
      }
    } else {
      buttonHtml += "<button class='btn secondary' onclick=\"Portal.adminAddGoal('" + employeeId + "')\">Admin Add Goal</button>";
      if (sheet.status === "Approved") buttonHtml += "<button class='btn danger' onclick=\"Portal.adminUnlock('" + employeeId + "')\">Unlock Exception</button>";
      if (sheet.status !== "Approved") buttonHtml += "<button class='btn good' onclick=\"Portal.adminLock('" + employeeId + "')\">Force Lock</button>";
    }

    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>" + escapeHtml(employee.name) + " goal sheet</h3><p class='section-copy'>Status: <span class='status-pill " + statusClass(sheet.status) + "'>" + escapeHtml(sheet.status) + "</span> " + (sheet.lockedAt ? "<span class='lock-pill'>Locked " + formatDate(sheet.lockedAt) + "</span>" : "") + "</p></div><div class='row-actions'>" + buttonHtml + "</div></div>";
    if (sheet.returnedReason) html += "<div class='warning-box'><strong>Return note</strong><br>" + escapeHtml(sheet.returnedReason) + "</div><br>";
    html += "<div class='grid three'><div class='stat-tile'><div class='num'>" + stats.goalCount + "/8</div><div class='cap'>Goals created</div></div><div class='stat-tile'><div class='num'>" + stats.totalWeight + "%</div><div class='cap'>Total weightage</div></div><div class='stat-tile'><div class='num'>v" + sheet.version + "</div><div class='cap'>Sheet version</div></div></div><br>";
    html += "<div class='weight-bar-shell'><div class='weight-bar " + totalClass + "' style='width:" + clamp(stats.totalWeight, 0, 120) + "%'></div></div><div class='help-text'>Required: exactly 100 percent total weightage, minimum 10 percent per goal, maximum 8 goals.</div><br>" + errorsHtml + "</div>";
    html += "<div class='goal-builder'>";
    if (!sheet.goals.length) html += "<div class='empty-state'><strong>No goals yet</strong>Use Add Goal to create your first goal.</div>";
    sheet.goals.forEach(function (goalItem, index) {
      html += renderGoalCard(sheet, goalItem, index, editable, adminMode);
    });
    html += "</div>";
    return html;
  }

  function renderGoalCard(sheet, goalItem, index, editable, adminMode) {
    var employeeId = sheet.employeeId;
    var canDelete = editable && (!goalItem.shared || adminMode);
    var employee = getUser(employeeId);
    var shared = sharedBadge(goalItem, employeeId);
    var canEditTitle = adminMode || canEditGoalField(sheet, goalItem, "title");
    var canEditThrust = adminMode || canEditGoalField(sheet, goalItem, "thrustArea");
    var canEditWeight = adminMode || canEditGoalField(sheet, goalItem, "weightage");
    var canEditTarget = adminMode || canEditGoalField(sheet, goalItem, "target");
    var canEditDesc = adminMode || canEditGoalField(sheet, goalItem, "description");
    var canEditUom = adminMode || canEditGoalField(sheet, goalItem, "uom");
    var thrustOptions = THRUST_AREAS.map(function (area) { return "<option value='" + escapeHtml(area) + "'" + (goalItem.thrustArea === area ? " selected" : "") + ">" + escapeHtml(area) + "</option>"; }).join("");
    var uomOptions = ["Numeric", "%", "Timeline", "Zero-based"].map(function (u) { return "<option value='" + u + "'" + (goalItem.uom === u ? " selected" : "") + ">" + u + "</option>"; }).join("");
    var successOptions = [
      ["min", "Min - higher is better"],
      ["max", "Max - lower is better"],
      ["timeline", "Timeline - date based"],
      ["zero", "Zero - zero is success"]
    ].map(function (pair) { return "<option value='" + pair[0] + "'" + (goalItem.success === pair[0] ? " selected" : "") + ">" + pair[1] + "</option>"; }).join("");
    var disableTarget = !canEditTarget || goalItem.uom === "Zero-based";
    return "<div class='goal-card'><div class='goal-card-header'><div><div class='goal-title-line'><span class='micro-pill info'>Goal " + (index + 1) + "</span><span class='goal-name'>" + escapeHtml(goalItem.title || "Untitled goal") + "</span>" + (goalItem.shared ? "<span class='micro-pill info'>Shared</span>" : "") + "</div><div class='goal-desc'>" + escapeHtml(goalItem.description || "No description entered yet.") + "</div>" + shared + "</div><div class='row-actions'>" + (canDelete ? "<button class='btn danger small' onclick=\"Portal.deleteGoal('" + employeeId + "','" + goalItem.id + "')\">Delete</button>" : "<span class='lock-pill'>Protected</span>") + "</div></div>" +
      "<div class='goal-grid'>" +
        fieldSelect("Thrust Area", "form-col-4", thrustOptions, "Portal.updateGoal('" + employeeId + "','" + goalItem.id + "','thrustArea', this.value)", !canEditThrust, "Select the strategic area this goal supports.") +
        fieldInput("Goal Title", "form-col-4", "text", goalItem.title, "Portal.updateGoal('" + employeeId + "','" + goalItem.id + "','title', this.value)", !canEditTitle, "Clear, measurable title.") +
        fieldInput("Weightage %", "form-col-2", "number", goalItem.weightage, "Portal.updateGoal('" + employeeId + "','" + goalItem.id + "','weightage', this.value)", !canEditWeight, "Min 10 percent.") +
        fieldSelect("UoM", "form-col-2", uomOptions, "Portal.updateGoal('" + employeeId + "','" + goalItem.id + "','uom', this.value)", !canEditUom, "Numeric, percent, timeline, or zero-based.") +
        fieldTextarea("Description", "form-col-8", goalItem.description, "Portal.updateGoal('" + employeeId + "','" + goalItem.id + "','description', this.value)", !canEditDesc, "Describe scope, business outcome, and boundary conditions.") +
        fieldSelect("Score Formula", "form-col-4", successOptions, "Portal.updateGoal('" + employeeId + "','" + goalItem.id + "','success', this.value)", !canEditUom, "Min uses Achievement/Target. Max uses Target/Achievement.") +
        fieldInput("Target", "form-col-3", goalItem.uom === "Timeline" ? "number" : "number", goalItem.target, "Portal.updateGoal('" + employeeId + "','" + goalItem.id + "','target', this.value)", disableTarget, goalItem.uom === "Zero-based" ? "Zero-based target is always 0." : "Planned target for achievement calculation.") +
        fieldInput("Unit", "form-col-3", "text", goalItem.unit, "Portal.updateGoal('" + employeeId + "','" + goalItem.id + "','unit', this.value)", !canEditTarget, "Examples: INR, days, %, incidents.") +
        fieldInput("Deadline", "form-col-3", "date", goalItem.deadline, "Portal.updateGoal('" + employeeId + "','" + goalItem.id + "','deadline', this.value)", !canEditTarget, "Used for timeline scoring and annual governance.") +
        "<div class='form-col-3'><label class='label'>Current target</label><div class='info-box'>" + escapeHtml(targetDisplay(goalItem)) + "</div></div>" +
      "</div></div>";
  }

  function fieldInput(label, col, type, value, handler, disabled, help) {
    return "<div class='" + col + "'><label class='label'>" + escapeHtml(label) + "</label><input class='input' type='" + escapeHtml(type) + "' value='" + escapeHtml(value == null ? "" : value) + "' onchange=\"" + handler + "\"" + (disabled ? " disabled" : "") + "><div class='help-text'>" + escapeHtml(help || "") + "</div></div>";
  }

  function fieldTextarea(label, col, value, handler, disabled, help) {
    return "<div class='" + col + "'><label class='label'>" + escapeHtml(label) + "</label><textarea class='textarea' onchange=\"" + handler + "\"" + (disabled ? " disabled" : "") + ">" + escapeHtml(value || "") + "</textarea><div class='help-text'>" + escapeHtml(help || "") + "</div></div>";
  }

  function fieldSelect(label, col, options, handler, disabled, help) {
    return "<div class='" + col + "'><label class='label'>" + escapeHtml(label) + "</label><select class='select' onchange=\"" + handler + "\"" + (disabled ? " disabled" : "") + ">" + options + "</select><div class='help-text'>" + escapeHtml(help || "") + "</div></div>";
  }

  function renderApprovals(user) {
    if (user.role !== "Manager" && user.role !== "Admin") return permissionCard("Only managers and admins can approve goal sheets.");
    var team = accessibleEmployees(user);
    var submitted = team.filter(function (e) { return sheetOf(e.id).status === "Submitted"; });
    var others = team.filter(function (e) { return sheetOf(e.id).status !== "Submitted"; });
    var html = "<section class='grid'><div class='card'><div class='section-head'><div><h3 class='section-title'>Approval queue</h3><p class='section-copy'>Managers can edit targets and weightage inline before approval. Approval locks the sheet and blocks further employee edits without HR/admin intervention.</p></div><span class='status-pill " + (submitted.length ? "warn" : "good") + "'>" + submitted.length + " pending</span></div></div>";
    if (!submitted.length) html += "<div class='success-box'>No submitted goal sheets are waiting for approval.</div>";
    submitted.forEach(function (employee) { html += renderApprovalCard(employee); });
    html += "<div class='card'><div class='section-head'><div><h3 class='section-title'>Other team sheets</h3><p class='section-copy'>View current status for employees not in the approval queue.</p></div></div><div class='person-list'>";
    others.forEach(function (employee) {
      var sheet = sheetOf(employee.id);
      html += "<div class='person-row'><div class='mini-avatar'>" + escapeHtml(employee.avatar) + "</div><div><div class='person-name'>" + escapeHtml(employee.name) + "</div><div class='person-meta'>" + escapeHtml(employee.department) + " | " + sheet.goals.length + " goals | " + sheetStats(sheet).totalWeight + "% weight</div></div><span class='status-pill " + statusClass(sheet.status) + "'>" + escapeHtml(sheet.status) + "</span></div>";
    });
    html += "</div></div></section>";
    return html;
  }

  function renderApprovalCard(employee) {
    var sheet = sheetOf(employee.id);
    var validation = validateSheet(sheet);
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>" + escapeHtml(employee.name) + "</h3><p class='section-copy'>" + escapeHtml(employee.title) + " | Submitted " + formatDateTime(sheet.submittedAt) + " | Version " + sheet.version + "</p></div><div class='row-actions'><button class='btn good small' onclick=\"Portal.approveSheet('" + employee.id + "')\">Approve and Lock</button><button class='btn danger small' onclick=\"Portal.openReturnModal('" + employee.id + "')\">Return for Rework</button></div></div>";
    html += validation.valid ? "<div class='success-box'>Validation is clean. Approval will lock all goals.</div><br>" : "<div class='error-box'><strong>Cannot approve until fixed</strong><br>" + validation.errors.map(escapeHtml).join("<br>") + "</div><br>";
    html += "<div class='table-wrap'><table><thead><tr><th>Goal</th><th>Thrust</th><th>UoM</th><th>Target</th><th>Deadline</th><th>Weightage</th><th>Shared</th></tr></thead><tbody>";
    sheet.goals.forEach(function (goalItem) {
      var disableTarget = goalItem.uom === "Zero-based";
      html += "<tr><td><strong>" + escapeHtml(goalItem.title) + "</strong><div class='person-meta'>" + escapeHtml(goalItem.description) + "</div></td><td>" + escapeHtml(goalItem.thrustArea) + "</td><td>" + escapeHtml(goalItem.uom) + "<div class='help-text'>" + escapeHtml(goalItem.success) + " formula</div></td><td><input class='input compact' type='number' value='" + escapeHtml(goalItem.target) + "' onchange=\"Portal.managerUpdateGoal('" + employee.id + "','" + goalItem.id + "','target', this.value)\"" + (disableTarget ? " disabled" : "") + "><div class='help-text'>" + escapeHtml(goalItem.unit || "") + "</div></td><td><input class='input compact' type='date' value='" + escapeHtml(goalItem.deadline || "") + "' onchange=\"Portal.managerUpdateGoal('" + employee.id + "','" + goalItem.id + "','deadline', this.value)\"></td><td><input class='input compact' type='number' value='" + escapeHtml(goalItem.weightage) + "' onchange=\"Portal.managerUpdateGoal('" + employee.id + "','" + goalItem.id + "','weightage', this.value)\"></td><td>" + (goalItem.shared ? "<span class='micro-pill info'>Shared KPI</span>" : "-") + "</td></tr>";
    });
    html += "</tbody></table></div></div>";
    return html;
  }

  function renderCheckins(user) {
    if (user.role === "Employee") return renderEmployeeCheckins(user);
    if (user.role === "Manager") return renderManagerCheckins(user);
    return "<section class='grid'>" + renderCompletionDashboard(activeQuarter()) + renderCheckinGovernanceTable(activeQuarter()) + "</section>";
  }

  function renderEmployeeCheckins(user) {
    var period = state.settings.activePeriod;
    var isQuarter = QUARTERS.indexOf(period) >= 0;
    var q = isQuarter ? period : activeQuarter();
    var sheet = sheetOf(user.id);
    var manager = getUser(user.managerId);
    var checkin = completionForQuarter(user.id, q);
    var html = "<section class='grid'><div class='card'><div class='section-head'><div><h3 class='section-title'>Achievement capture - " + escapeHtml(quarterShort(q)) + "</h3><p class='section-copy'>Enter actual achievement and progress status per goal. Progress scores are computed for tracking only, not ratings.</p></div><span class='status-pill " + (isQuarter ? "info" : "warn") + "'>" + (isQuarter ? "Capture enabled" : "Capture locked") + "</span></div>";
    if (!isQuarter) html += "<div class='warning-box'><strong>Quarterly capture is closed.</strong><br>The active portal window is " + escapeHtml(periodLabel(period)) + ". HR/admin must switch to Q1-Q4 to enable achievement input.</div>";
    if (sheet.status !== "Approved") html += "<div class='warning-box'><strong>Goal sheet is not approved.</strong><br>Quarterly achievement capture is recommended after L1 approval and lock.</div>";
    html += "</div>";
    html += "<div class='card'><div class='section-head'><div><h3 class='section-title'>Goal updates</h3><p class='section-copy'>Manager: " + escapeHtml(manager ? manager.name : "-") + " | Check-in: " + (checkin ? "Completed " + formatDateTime(checkin.completedAt) : "Pending manager comment") + "</p></div><button class='btn secondary small' onclick='Portal.saveStateOnly()'>Save updates</button></div>";
    if (!sheet.goals.length) html += "<div class='empty-state'><strong>No goals found</strong>Create and submit goals first.</div>";
    sheet.goals.forEach(function (goalItem) {
      html += renderAchievementRow(user.id, goalItem, q, isQuarter);
    });
    html += "</div>" + renderManagerCommentCard(user.id, q) + "</section>";
    return html;
  }

  function renderAchievementRow(employeeId, goalItem, q, enabled) {
    var a = achievement(goalItem, q);
    var score = progressScore(goalItem, q);
    var readOnlyShared = goalItem.shared && goalItem.sharedPrimaryOwnerId !== employeeId;
    var disabled = !enabled || readOnlyShared;
    var statusOptions = STATUS_OPTIONS.map(function (s) { return "<option value='" + s + "'" + (a.status === s ? " selected" : "") + ">" + s + "</option>"; }).join("");
    var actualHelp = readOnlyShared ? "Synced from primary owner " + (getUser(goalItem.sharedPrimaryOwnerId) ? getUser(goalItem.sharedPrimaryOwnerId).name : "") : "Enter actual achievement for " + quarterShort(q) + ".";
    return "<div class='checkin-row'><div><strong>" + escapeHtml(goalItem.title) + "</strong><div class='person-meta'>Target: " + escapeHtml(targetDisplay(goalItem)) + " | Weight: " + escapeHtml(goalItem.weightage) + "%</div>" + sharedBadge(goalItem, employeeId) + "</div><div><label class='label'>Actual</label><input class='input compact' type='number' value='" + escapeHtml(a.actual) + "' onchange=\"Portal.updateAchievement('" + employeeId + "','" + goalItem.id + "','" + q + "','actual', this.value)\"" + (disabled ? " disabled" : "") + "><div class='help-text'>" + escapeHtml(actualHelp) + "</div></div><div><label class='label'>Status</label><select class='select' onchange=\"Portal.updateAchievement('" + employeeId + "','" + goalItem.id + "','" + q + "','status', this.value)\"" + (disabled ? " disabled" : "") + ">" + statusOptions + "</select></div><div><label class='label'>Completion date</label><input class='input compact' type='date' value='" + escapeHtml(a.completionDate || "") + "' onchange=\"Portal.updateAchievement('" + employeeId + "','" + goalItem.id + "','" + q + "','completionDate', this.value)\"" + (disabled ? " disabled" : "") + "></div><div style='display:flex; gap:12px; align-items:center'>" + progressRing(score.score) + "<div><div class='person-name'>" + (score.score == null ? "Pending" : score.score + "%") + "</div><div class='person-meta'>" + escapeHtml(score.note) + "</div></div></div><div style='grid-column:1 / -1'><label class='label'>Employee note</label><textarea class='textarea' onchange=\"Portal.updateAchievement('" + employeeId + "','" + goalItem.id + "','" + q + "','comment', this.value)\"" + (disabled ? " disabled" : "") + ">" + escapeHtml(a.comment || "") + "</textarea></div></div>";
  }

  function renderManagerCheckins(user) {
    var team = teamOf(user.id);
    var selected = state.ui.managerCheckEmployeeId;
    if (!team.some(function (e) { return e.id === selected; })) selected = team[0] ? team[0].id : "";
    var q = state.ui.managerCheckQuarter || activeQuarter();
    var employeeOptions = team.map(function (e) { return "<option value='" + e.id + "'" + (selected === e.id ? " selected" : "") + ">" + escapeHtml(e.name + " - " + sheetOf(e.id).status) + "</option>"; }).join("");
    var quarterOptions = QUARTERS.map(function (quarter) { return "<option value='" + quarter + "'" + (q === quarter ? " selected" : "") + ">" + escapeHtml(quarterShort(quarter)) + "</option>"; }).join("");
    var html = "<section class='grid'><div class='card'><div class='section-head'><div><h3 class='section-title'>Structured manager check-in</h3><p class='section-copy'>Review planned target vs achievement, document the discussion, and mark the quarterly check-in as complete.</p></div></div><div class='grid two'><div><label class='label'>Team member</label><select class='select' onchange='Portal.setManagerCheckEmployee(this.value)'>" + employeeOptions + "</select></div><div><label class='label'>Quarter</label><select class='select' onchange='Portal.setManagerCheckQuarter(this.value)'>" + quarterOptions + "</select></div></div></div>";
    if (!selected) return html + "<div class='empty-state'><strong>No direct reports</strong>No employees are mapped to you.</div></section>";
    html += renderManagerCheckinDetail(selected, q);
    html += renderCompletionDashboard(q, user.id) + "</section>";
    return html;
  }

  function renderManagerCheckinDetail(employeeId, q) {
    var employee = getUser(employeeId);
    var sheet = sheetOf(employeeId);
    var manager = currentUser();
    var ci = state.checkins.find(function (item) { return item.employeeId === employeeId && item.quarter === q; }) || { structured: {} };
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>" + escapeHtml(employee.name) + " - " + escapeHtml(quarterShort(q)) + " discussion</h3><p class='section-copy'>Goal status: " + escapeHtml(sheet.status) + " | Check-in: " + (ci.completedAt ? "Completed " + formatDateTime(ci.completedAt) : "Draft / pending") + "</p></div><div class='row-actions'><button class='btn secondary small' onclick=\"Portal.saveCheckin('" + employeeId + "','" + q + "', false)\">Save Draft</button><button class='btn good small' onclick=\"Portal.saveCheckin('" + employeeId + "','" + q + "', true)\">Mark Complete</button></div></div>";
    html += "<div class='table-wrap'><table><thead><tr><th>Goal</th><th>Planned target</th><th>Actual</th><th>Status</th><th>Score</th><th>Employee note</th></tr></thead><tbody>";
    sheet.goals.forEach(function (goalItem) {
      var a = achievement(goalItem, q);
      var score = progressScore(goalItem, q);
      html += "<tr><td><strong>" + escapeHtml(goalItem.title) + "</strong><div class='person-meta'>" + escapeHtml(goalItem.thrustArea) + " | " + escapeHtml(goalItem.weightage) + "%</div></td><td>" + escapeHtml(targetDisplay(goalItem)) + "</td><td>" + (a.actual === "" ? "-" : escapeHtml(niceNumber(a.actual))) + "</td><td><span class='status-pill " + statusClass(a.status) + "'>" + escapeHtml(a.status) + "</span></td><td>" + progressRing(score.score) + "</td><td>" + escapeHtml(a.comment || "-") + "</td></tr>";
    });
    html += "</tbody></table></div><br>";
    html += "<div class='goal-grid'>" +
      fieldTextarea("Overall check-in comment", "form-col-12", ci.structured.summary || "", "Portal.updateCheckinDraft('" + employeeId + "','" + q + "','summary', this.value)", false, "Structured narrative that documents the discussion.") +
      fieldTextarea("Wins", "form-col-6", ci.structured.wins || "", "Portal.updateCheckinDraft('" + employeeId + "','" + q + "','wins', this.value)", false, "What worked well this quarter?") +
      fieldTextarea("Blockers", "form-col-6", ci.structured.blockers || "", "Portal.updateCheckinDraft('" + employeeId + "','" + q + "','blockers', this.value)", false, "What risks or blockers need attention?") +
      fieldTextarea("Manager support", "form-col-6", ci.structured.support || "", "Portal.updateCheckinDraft('" + employeeId + "','" + q + "','support', this.value)", false, "What support will the manager provide?") +
      fieldTextarea("Next action", "form-col-6", ci.structured.next || "", "Portal.updateCheckinDraft('" + employeeId + "','" + q + "','next', this.value)", false, "Clear next action and owner.") +
      "</div></div>";
    return html;
  }

  function renderManagerCommentCard(employeeId, q) {
    var ci = state.checkins.find(function (item) { return item.employeeId === employeeId && item.quarter === q; });
    if (!ci) return "<div class='card'><div class='section-head'><div><h3 class='section-title'>Manager check-in comment</h3><p class='section-copy'>No manager comment has been logged yet for " + escapeHtml(quarterShort(q)) + ".</p></div></div><div class='empty-state'><strong>Awaiting manager check-in</strong>Your L1 manager will document the structured discussion after reviewing actual achievement.</div></div>";
    return "<div class='card'><div class='section-head'><div><h3 class='section-title'>Manager check-in comment</h3><p class='section-copy'>Completed by " + escapeHtml(getUser(ci.managerId).name) + " on " + formatDateTime(ci.completedAt) + ".</p></div></div><div class='grid two'><div class='info-box'><strong>Summary</strong><br>" + escapeHtml(ci.structured.summary || "-") + "</div><div class='info-box'><strong>Next action</strong><br>" + escapeHtml(ci.structured.next || "-") + "</div><div class='success-box'><strong>Wins</strong><br>" + escapeHtml(ci.structured.wins || "-") + "</div><div class='warning-box'><strong>Blockers / support</strong><br>" + escapeHtml((ci.structured.blockers || "-") + " | " + (ci.structured.support || "-")) + "</div></div></div>";
  }

  function renderSharedKpi(user) {
    if (user.role !== "Manager" && user.role !== "Admin") return permissionCard("Only managers and admins can push shared KPIs.");
    var scopeEmployees = accessibleEmployees(user);
    var primaryOptions = scopeEmployees.map(function (e) { return "<option value='" + e.id + "'>" + escapeHtml(e.name + " - " + e.department) + "</option>"; }).join("");
    var recipientChecks = scopeEmployees.map(function (e) {
      return "<label class='person-row' style='grid-template-columns:auto 1fr; cursor:pointer'><input type='checkbox' class='shared-recipient' value='" + e.id + "' checked><span><span class='person-name'>" + escapeHtml(e.name) + "</span><span class='person-meta'>" + escapeHtml(e.title) + "</span></span></label>";
    }).join("");
    var html = "<section class='grid main-layout'><div class='grid'><div class='card'><div class='section-head'><div><h3 class='section-title'>Create shared departmental KPI</h3><p class='section-copy'>Push a KPI to multiple goal sheets. Recipients can adjust weightage only; title, description, UoM, and target remain read-only for employees. Actual achievement syncs from the primary owner across linked sheets.</p></div></div>";
    html += "<div class='goal-grid'>" +
      "<div class='form-col-6'><label class='label'>KPI title</label><input id='shared-title' class='input' placeholder='Example: Regional cross-sell sprint'><div class='help-text'>Clear shared goal title pushed to selected sheets.</div></div>" +
      "<div class='form-col-3'><label class='label'>Target</label><input id='shared-target' class='input' type='number' placeholder='85'><div class='help-text'>Planned target.</div></div>" +
      "<div class='form-col-3'><label class='label'>Default weightage</label><input id='shared-weight' class='input' type='number' value='10'><div class='help-text'>Recipients may adjust later.</div></div>" +
      "<div class='form-col-4'><label class='label'>Thrust Area</label><select id='shared-thrust' class='select'>" + THRUST_AREAS.map(function (area) { return "<option value='" + escapeHtml(area) + "'>" + escapeHtml(area) + "</option>"; }).join("") + "</select></div>" +
      "<div class='form-col-4'><label class='label'>UoM</label><select id='shared-uom' class='select'><option>Numeric</option><option>%</option><option>Timeline</option><option>Zero-based</option></select></div>" +
      "<div class='form-col-4'><label class='label'>Formula</label><select id='shared-success' class='select'><option value='min'>Min - higher is better</option><option value='max'>Max - lower is better</option><option value='timeline'>Timeline - date based</option><option value='zero'>Zero - zero is success</option></select></div>" +
      "<div class='form-col-4'><label class='label'>Unit</label><input id='shared-unit' class='input' value='%'></div>" +
      "<div class='form-col-4'><label class='label'>Deadline</label><input id='shared-deadline' class='input' type='date' value='2027-03-31'></div>" +
      "<div class='form-col-4'><label class='label'>Primary owner</label><select id='shared-primary' class='select'>" + primaryOptions + "</select></div>" +
      "<div class='form-col-12'><label class='label'>Description</label><textarea id='shared-description' class='textarea' placeholder='Describe the shared KPI and why it applies to the selected employees.'></textarea></div>" +
      "<div class='form-col-12'><label class='label'>Recipients</label><div class='grid two'>" + recipientChecks + "</div></div>" +
      "<div class='form-col-12'><button class='btn' onclick='Portal.createSharedGoal()'>Push Shared KPI</button></div>" +
      "</div></div>" + renderSharedGroupsList(user) + "</div><aside class='grid'>" + renderSharedRulesCard() + renderGoalDistributionMini() + "</aside></section>";
    return html;
  }

  function renderSharedRulesCard() {
    return "<div class='card'><div class='section-head'><div><h3 class='section-title'>Shared KPI rules</h3><p class='section-copy'>Implemented rules for linked goals.</p></div></div><div class='timeline'><div class='timeline-item active'><div class='timeline-dot'>1</div><div class='timeline-main'><div class='timeline-title'>Read-only KPI definition</div><div class='timeline-meta'>Employees cannot change title, target, UoM, formula, or description.</div></div></div><div class='timeline-item active'><div class='timeline-dot'>2</div><div class='timeline-main'><div class='timeline-title'>Weightage autonomy</div><div class='timeline-meta'>Recipients may adjust weightage to rebalance their sheet to 100 percent.</div></div></div><div class='timeline-item active'><div class='timeline-dot'>3</div><div class='timeline-main'><div class='timeline-title'>Primary owner sync</div><div class='timeline-meta'>Quarterly actuals from the primary owner sync to all linked copies.</div></div></div></div></div>";
  }

  function renderSharedGroupsList(user) {
    var visibleEmployees = accessibleEmployees(user).map(function (e) { return e.id; });
    var groups = state.sharedGroups.filter(function (g) {
      if (user.role === "Admin") return true;
      return g.linkedGoalIds.some(function (gid) {
        var found = findGoal(gid);
        return found && visibleEmployees.indexOf(found.sheet.employeeId) >= 0;
      });
    });
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>Existing shared KPI groups</h3><p class='section-copy'>Live linked-goal groups and sync ownership.</p></div></div>";
    if (!groups.length) return html + "<div class='empty-state'><strong>No shared KPIs</strong>Create one above.</div></div>";
    html += "<div class='person-list'>";
    groups.forEach(function (g) {
      var primary = getUser(g.primaryOwnerId);
      var linked = g.linkedGoalIds.map(findGoal).filter(Boolean);
      var avg = averageOf(linked.map(function (x) { return progressScore(x.goal, activeQuarter()).score; }));
      html += "<div class='person-row' style='grid-template-columns:1fr auto'><div><div class='person-name'>" + escapeHtml(g.title) + "</div><div class='person-meta'>Primary: " + escapeHtml(primary ? primary.name : "-") + " | Linked sheets: " + linked.length + " | Target: " + escapeHtml(g.target + " " + g.uom) + "</div><div style='margin-top:8px'>" + linked.map(function (x) { return "<span class='micro-pill info'>" + escapeHtml(getUser(x.sheet.employeeId).name) + "</span>"; }).join(" ") + "</div></div><div>" + progressRing(avg) + "</div></div>";
    });
    html += "</div></div>";
    return html;
  }

  function renderReports(user) {
    var scope = accessibleEmployees(user);
    var q = state.ui.reportQuarter || activeQuarter();
    var search = state.ui.reportSearch || "";
    var quarterOptions = QUARTERS.map(function (quarter) { return "<option value='" + quarter + "'" + (q === quarter ? " selected" : "") + ">" + escapeHtml(quarterShort(quarter)) + "</option>"; }).join("");
    var rows = reportRows(scope, q).filter(function (row) {
      if (!search) return true;
      return JSON.stringify(row).toLowerCase().indexOf(search.toLowerCase()) >= 0;
    });
    var html = "<section class='grid'><div class='card'><div class='section-head'><div><h3 class='section-title'>Achievement report</h3><p class='section-copy'>Exportable planned target vs actual achievement for all accessible employees. Admin sees all employees; managers see direct reports; employees see their own rows.</p></div><div class='row-actions'><button class='btn secondary small' onclick='Portal.exportCsv()'>Export CSV</button><button class='btn small' onclick='Portal.exportExcel()'>Export Excel</button></div></div><div class='search-row'><select class='select' onchange='Portal.setReportQuarter(this.value)'>" + quarterOptions + "</select><input class='input' placeholder='Search report...' value='" + escapeHtml(search) + "' oninput='Portal.setReportSearch(this.value)'></div></div>";
    html += "<div class='table-card card'><div class='table-wrap'><table><thead><tr><th>Employee</th><th>Manager</th><th>Department</th><th>Goal</th><th>Thrust</th><th>UoM</th><th>Planned Target</th><th>Weight</th><th>Actual</th><th>Status</th><th>Score</th><th>Check-in</th></tr></thead><tbody>";
    rows.forEach(function (row) {
      html += "<tr><td><strong>" + escapeHtml(row.employee) + "</strong></td><td>" + escapeHtml(row.manager) + "</td><td>" + escapeHtml(row.department) + "</td><td>" + escapeHtml(row.goal) + "</td><td>" + escapeHtml(row.thrust) + "</td><td>" + escapeHtml(row.uom) + "</td><td>" + escapeHtml(row.target) + "</td><td>" + escapeHtml(row.weightage) + "%</td><td>" + escapeHtml(row.actual) + "</td><td><span class='status-pill " + statusClass(row.status) + "'>" + escapeHtml(row.status) + "</span></td><td>" + escapeHtml(row.score) + "</td><td>" + escapeHtml(row.checkin) + "</td></tr>";
    });
    html += "</tbody></table></div></div></section>";
    return html;
  }

  function reportRows(scope, q) {
    var rows = [];
    scope.forEach(function (employee) {
      var manager = getUser(employee.managerId);
      var ci = completionForQuarter(employee.id, q);
      sheetOf(employee.id).goals.forEach(function (goalItem) {
        var a = achievement(goalItem, q);
        var score = progressScore(goalItem, q).score;
        rows.push({
          employee: employee.name,
          manager: manager ? manager.name : "-",
          department: employee.department,
          goal: goalItem.title,
          thrust: goalItem.thrustArea,
          uom: goalItem.uom,
          target: targetDisplay(goalItem),
          weightage: goalItem.weightage,
          actual: a.actual === "" ? "" : niceNumber(a.actual),
          status: a.status || "Not Started",
          score: score == null ? "" : score + "%",
          checkin: ci ? "Completed " + formatDate(ci.completedAt) : "Pending"
        });
      });
    });
    return rows;
  }

  function renderAudit(user) {
    if (user.role !== "Admin") return permissionCard("Only Admin / HR can access the audit trail.");
    var search = state.ui.auditSearch || "";
    var entries = state.audit.filter(function (a) {
      if (!search) return true;
      var actor = getUser(a.actorId);
      return (JSON.stringify(a) + " " + (actor ? actor.name : "")).toLowerCase().indexOf(search.toLowerCase()) >= 0;
    });
    var html = "<section class='grid'><div class='card'><div class='section-head'><div><h3 class='section-title'>Audit trail</h3><p class='section-copy'>Every exception, post-lock change, approval, return, sync, and export-worthy governance event is captured with who, what, and when.</p></div><span class='status-pill warn'>" + state.audit.filter(function (a) { return a.afterLock; }).length + " after-lock events</span></div><input class='input' placeholder='Search audit entries...' value='" + escapeHtml(search) + "' oninput='Portal.setUi(\"auditSearch\", this.value)'></div>";
    html += "<div class='table-card card'><div class='table-wrap'><table><thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Target</th><th>Details</th><th>After lock</th></tr></thead><tbody>";
    entries.forEach(function (a) {
      var actor = getUser(a.actorId);
      html += "<tr><td>" + formatDateTime(a.createdAt) + "</td><td>" + escapeHtml(actor ? actor.name : a.actorId) + "</td><td><strong>" + escapeHtml(a.action) + "</strong></td><td>" + escapeHtml(a.targetType + " / " + a.targetId) + "</td><td><div class='audit-change'>" + escapeHtml(a.details || "-") + renderChanges(a.changes) + "</div></td><td><span class='status-pill " + (a.afterLock ? "warn" : "info") + "'>" + (a.afterLock ? "Yes" : "No") + "</span></td></tr>";
    });
    html += "</tbody></table></div></div></section>";
    return html;
  }

  function renderChanges(changes) {
    if (!changes || !changes.length) return "";
    return changes.map(function (c) { return "<span><span class='diff'>" + escapeHtml(c.field) + "</span> " + escapeHtml(c.from) + " -> " + escapeHtml(c.to) + "</span>"; }).join("");
  }

  function renderCycle(user) {
    if (user.role !== "Admin") return permissionCard("Only Admin / HR can configure cycles.");
    var html = "<section class='grid main-layout'><div class='grid'><div class='card'><div class='section-head'><div><h3 class='section-title'>Cycle configuration</h3><p class='section-copy'>Configure active period, demo date, lock date, and quarter windows. These values control goal submission and achievement capture enforcement.</p></div></div><div class='grid two'><div><label class='label'>Cycle name</label><input class='input' value='" + escapeHtml(state.settings.cycleName) + "' onchange='Portal.updateSetting(\"cycleName\", this.value)'></div><div><label class='label'>Demo current date</label><input class='input' type='date' value='" + escapeHtml(state.settings.currentDate) + "' onchange='Portal.updateSetting(\"currentDate\", this.value)'></div><div><label class='label'>Active period</label><select class='select' onchange='Portal.updateSetting(\"activePeriod\", this.value)'>" + PERIOD_ORDER.map(function (p) { return "<option value='" + p + "'" + (state.settings.activePeriod === p ? " selected" : "") + ">" + escapeHtml(periodLabel(p)) + "</option>"; }).join("") + "</select></div><div><label class='label'>Goal lock date</label><input class='input' type='date' value='" + escapeHtml(state.settings.lockDate) + "' onchange='Portal.updateSetting(\"lockDate\", this.value)'></div></div></div>";
    html += "<div class='card'><div class='section-head'><div><h3 class='section-title'>Window schedule</h3><p class='section-copy'>Quarterly windows required by the BRD.</p></div></div><div class='table-wrap'><table><thead><tr><th>Period</th><th>Opens</th><th>Closes</th><th>Action</th><th>Status</th></tr></thead><tbody>";
    PERIOD_ORDER.forEach(function (p) {
      var w = state.settings.windows[p];
      html += "<tr><td><strong>" + escapeHtml(w.label) + "</strong></td><td><input class='input compact' type='date' value='" + escapeHtml(w.opens) + "' onchange=\"Portal.updateWindow('" + p + "','opens', this.value)\"></td><td><input class='input compact' type='date' value='" + escapeHtml(w.closes) + "' onchange=\"Portal.updateWindow('" + p + "','closes', this.value)\"></td><td><input class='input compact' value='" + escapeHtml(w.action) + "' onchange=\"Portal.updateWindow('" + p + "','action', this.value)\"></td><td><span class='status-pill " + (state.settings.activePeriod === p ? "info" : "") + "'>" + (state.settings.activePeriod === p ? "Active" : "Inactive") + "</span></td></tr>";
    });
    html += "</tbody></table></div></div></div><aside class='grid'>" + renderScheduleCard() + renderOrgHierarchyCard() + "</aside></section>";
    return html;
  }

  function renderEscalations(user) {
    if (user.role !== "Admin") return permissionCard("Only Admin / HR can manage escalation rules.");
    var r = state.settings.escalationRules;
    var html = "<section class='grid main-layout'><div class='grid'><div class='card'><div class='section-head'><div><h3 class='section-title'>Rule-based escalation module</h3><p class='section-copy'>Configure thresholds and run a scan. The scan creates escalation log entries and simulated email/Teams notifications.</p></div><button class='btn' onclick='Portal.runEscalationScan()'>Run Escalation Scan</button></div><div class='grid four'><div><label class='label'>Submit goals within N days</label><input class='input' type='number' value='" + r.submissionDays + "' onchange='Portal.updateEscalationRule(\"submissionDays\", this.value)'></div><div><label class='label'>Approve within N days</label><input class='input' type='number' value='" + r.approvalDays + "' onchange='Portal.updateEscalationRule(\"approvalDays\", this.value)'></div><div><label class='label'>Check-in within N days</label><input class='input' type='number' value='" + r.checkinDays + "' onchange='Portal.updateEscalationRule(\"checkinDays\", this.value)'></div><div><label class='label'>Escalate to HR after N days</label><input class='input' type='number' value='" + r.hrEscalationDays + "' onchange='Portal.updateEscalationRule(\"hrEscalationDays\", this.value)'></div></div></div>";
    html += "<div class='card'><div class='section-head'><div><h3 class='section-title'>Escalation log</h3><p class='section-copy'>Visible to Admin / HR for tracking and resolution.</p></div></div>" + renderEscalationTable() + "</div></div><aside class='grid'>" + renderEscalationMini() + renderNotificationsMini(currentUser()) + "</aside></section>";
    return html;
  }

  function renderEscalationTable() {
    if (!state.escalations.length) return "<div class='empty-state'><strong>No escalations</strong>The latest scan did not find issues.</div>";
    var html = "<div class='table-wrap'><table><thead><tr><th>Created</th><th>Type</th><th>Employee</th><th>Manager</th><th>Level</th><th>Status</th><th>Message</th></tr></thead><tbody>";
    state.escalations.forEach(function (e) {
      var employee = getUser(e.subjectUserId);
      var manager = getUser(e.managerId);
      html += "<tr><td>" + formatDateTime(e.createdAt) + "</td><td><strong>" + escapeHtml(e.type) + "</strong></td><td>" + escapeHtml(employee ? employee.name : "-") + "</td><td>" + escapeHtml(manager ? manager.name : "-") + "</td><td>" + escapeHtml(e.level) + "</td><td><span class='status-pill warn'>" + escapeHtml(e.status) + "</span></td><td>" + escapeHtml(e.message) + "</td></tr>";
    });
    html += "</tbody></table></div>";
    return html;
  }

  function renderAnalytics(user) {
    var scope = accessibleEmployees(user);
    var q = state.ui.analyticsQuarter || activeQuarter();
    var quarterTabs = QUARTERS.map(function (quarter) { return "<button class='tab-btn " + (q === quarter ? "active" : "") + "' onclick=\"Portal.setUi('analyticsQuarter','" + quarter + "')\">" + quarterShort(quarter) + "</button>"; }).join("");
    return "<section class='grid'><div class='card'><div class='section-head'><div><h3 class='section-title'>Analytics module</h3><p class='section-copy'>QoQ trends, heatmaps, goal distribution, and manager effectiveness dashboards for the selected scope.</p></div></div><div class='tabs'>" + quarterTabs + "</div></div><div class='grid two'>" + renderQoqTrends(scope) + renderHeatmap(scope, q) + "</div><div class='grid two'>" + renderGoalDistribution(scope) + renderManagerEffectiveness(q) + "</div></section>";
  }

  function renderQoqTrends(scope) {
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>QoQ achievement trend</h3><p class='section-copy'>Average weighted progress by quarter across the selected population.</p></div></div><div class='bar-list'>";
    QUARTERS.forEach(function (q) {
      var avg = averageOf(scope.map(function (e) { return averageProgressForEmployee(e.id, q); }));
      var value = avg == null ? 0 : clamp(avg, 0, 120);
      html += "<div class='bar-row'><div class='bar-label'>" + escapeHtml(quarterShort(q)) + "</div><div class='bar-track'><div class='bar-fill' style='width:" + value + "%'></div></div><div class='bar-value'>" + (avg == null ? "-" : avg + "%") + "</div></div>";
    });
    html += "</div></div>";
    return html;
  }

  function renderHeatmap(scope, q) {
    var cells = [];
    scope.forEach(function (e) {
      var avg = averageProgressForEmployee(e.id, q) || 0;
      cells.push({ label: e.avatar, value: avg, employee: e.name });
    });
    while (cells.length < 12) cells.push({ label: "-", value: 0, employee: "Empty slot" });
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>Progress heatmap</h3><p class='section-copy'>Each tile is an employee. Darker green indicates stronger progress.</p></div></div><div class='heatmap'>";
    cells.slice(0, 24).forEach(function (cell) {
      var level = cell.value >= 90 ? "l4" : cell.value >= 70 ? "l3" : cell.value >= 40 ? "l2" : "l1";
      if (!cell.value) level = "";
      html += "<div class='heat-cell " + level + "' title='" + escapeHtml(cell.employee + " " + cell.value + "%") + "'>" + escapeHtml(cell.label) + "</div>";
    });
    html += "</div></div>";
    return html;
  }

  function renderGoalDistribution(scope) {
    var byThrust = {};
    var byUom = {};
    scope.forEach(function (e) {
      sheetOf(e.id).goals.forEach(function (g) {
        byThrust[g.thrustArea] = (byThrust[g.thrustArea] || 0) + 1;
        byUom[g.uom] = (byUom[g.uom] || 0) + 1;
      });
    });
    return "<div class='card'><div class='section-head'><div><h3 class='section-title'>Goal distribution analysis</h3><p class='section-copy'>Breakdown by Thrust Area and UoM type.</p></div></div><div class='grid two'><div>" + renderBarMap(byThrust) + "</div><div>" + renderBarMap(byUom) + "</div></div></div>";
  }

  function renderBarMap(map) {
    var entries = Object.keys(map).sort(function (a, b) { return map[b] - map[a]; });
    var max = Math.max.apply(null, entries.map(function (k) { return map[k]; }).concat([1]));
    var html = "<div class='bar-list'>";
    entries.forEach(function (key) {
      html += "<div class='bar-row'><div class='bar-label'>" + escapeHtml(key) + "</div><div class='bar-track'><div class='bar-fill' style='width:" + Math.round((map[key] / max) * 100) + "%'></div></div><div class='bar-value'>" + map[key] + "</div></div>";
    });
    html += "</div>";
    return html;
  }

  function renderManagerEffectiveness(q) {
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>Manager effectiveness dashboard</h3><p class='section-copy'>Comparison of check-in completion rates across L1 managers.</p></div></div><div class='bar-list'>";
    managers().forEach(function (m) {
      var team = teamOf(m.id);
      var completed = team.filter(function (e) { return completionForQuarter(e.id, q); }).length;
      var rate = team.length ? Math.round((completed / team.length) * 100) : 0;
      html += "<div class='bar-row'><div class='bar-label'>" + escapeHtml(m.name) + "</div><div class='bar-track'><div class='bar-fill' style='width:" + rate + "%'></div></div><div class='bar-value'>" + completed + "/" + team.length + "</div></div>";
    });
    html += "</div></div>";
    return html;
  }

  function renderIntegrations(user) {
    if (user.role !== "Admin") return permissionCard("Only Admin / HR can configure integrations.");
    var i = state.settings.integrations;
    return "<section class='grid main-layout'><div class='grid'><div class='card'><div class='section-head'><div><h3 class='section-title'>Microsoft Entra ID integration readiness</h3><p class='section-copy'>This local demo simulates SSO, group-role mapping, and org hierarchy sync. The architecture document explains how to replace localStorage with production APIs.</p></div></div><div class='grid two'><div><label class='label'>Tenant</label><input class='input' value='" + escapeHtml(i.entraTenant) + "' onchange='Portal.updateIntegration(\"entraTenant\", this.value)'></div><div><label class='label'>Entra SSO</label><select class='select' onchange='Portal.updateIntegration(\"entraEnabled\", this.value === \"true\")'><option value='true'" + (i.entraEnabled ? " selected" : "") + ">Enabled</option><option value='false'" + (!i.entraEnabled ? " selected" : "") + ">Disabled</option></select></div><div><label class='label'>Email notifications</label><select class='select' onchange='Portal.updateIntegration(\"emailEnabled\", this.value === \"true\")'><option value='true'" + (i.emailEnabled ? " selected" : "") + ">Enabled</option><option value='false'" + (!i.emailEnabled ? " selected" : "") + ">Disabled</option></select></div><div><label class='label'>Teams adaptive cards</label><select class='select' onchange='Portal.updateIntegration(\"teamsEnabled\", this.value === \"true\")'><option value='true'" + (i.teamsEnabled ? " selected" : "") + ">Enabled</option><option value='false'" + (!i.teamsEnabled ? " selected" : "") + ">Disabled</option></select></div><div><label class='label'>HR mailbox</label><input class='input' value='" + escapeHtml(i.hrMailbox) + "' onchange='Portal.updateIntegration(\"hrMailbox\", this.value)'></div><div><label class='label'>Teams connector</label><input class='input' value='" + escapeHtml(i.teamsWebhookName) + "' onchange='Portal.updateIntegration(\"teamsWebhookName\", this.value)'></div></div></div>" + renderOrgHierarchyCard() + "</div><aside class='grid'>" + renderTeamsPreview() + renderIntegrationEvents() + "</aside></section>";
  }

  function renderTeamsPreview() {
    return "<div class='card'><div class='section-head'><div><h3 class='section-title'>Teams adaptive card preview</h3><p class='section-copy'>Example manager notification with deep link.</p></div></div><div class='info-box'><strong>Neel Rao submitted goals</strong><br>4 goals | 100 percent weightage | Needs L1 approval<br><br><button class='btn small' onclick=\"Portal.setView('approvals')\">Open Goal Sheet</button></div></div>";
  }

  function renderIntegrationEvents() {
    return "<div class='card'><div class='section-head'><div><h3 class='section-title'>Notification events</h3><p class='section-copy'>Events wired in this demo.</p></div></div><div class='timeline'><div class='timeline-item active'><div class='timeline-dot'>A</div><div class='timeline-main'><div class='timeline-title'>Goal submitted</div><div class='timeline-meta'>Notify manager via email and Teams.</div></div></div><div class='timeline-item active'><div class='timeline-dot'>B</div><div class='timeline-main'><div class='timeline-title'>Approval / return</div><div class='timeline-meta'>Notify employee with action state.</div></div></div><div class='timeline-item active'><div class='timeline-dot'>C</div><div class='timeline-main'><div class='timeline-title'>Check-in reminder</div><div class='timeline-meta'>Escalation module creates reminders and HR logs.</div></div></div></div></div>";
  }

  function renderNotifications(user) {
    var notes = state.notifications.filter(function (n) { return user.role === "Admin" || n.userId === user.id; });
    var html = "<section class='grid'><div class='card'><div class='section-head'><div><h3 class='section-title'>Notification center</h3><p class='section-copy'>Simulated email, Teams, and in-app alerts for key workflow events.</p></div><button class='btn secondary small' onclick='Portal.markNotificationsRead()'>Mark Read</button></div></div><div class='person-list'>";
    if (!notes.length) html += "<div class='empty-state'><strong>No notifications</strong>No alerts have been generated.</div>";
    notes.forEach(function (n) {
      var target = getUser(n.userId);
      html += "<div class='person-row'><div class='mini-avatar'>" + escapeHtml(target ? target.avatar : "NA") + "</div><div><div class='person-name'>" + escapeHtml(n.title) + "</div><div class='person-meta'>" + escapeHtml(n.body) + "</div><div class='help-text'>" + escapeHtml(target ? target.name : "All") + " | " + formatDateTime(n.createdAt) + "</div></div><span class='status-pill " + (n.read ? "info" : "warn") + "'>" + (n.read ? "Read" : "New") + "</span></div>";
    });
    html += "</div></section>";
    return html;
  }

  function renderCompletionDashboard(q, managerId) {
    var scope = managerId ? teamOf(managerId) : employees();
    var completed = scope.filter(function (e) { return completionForQuarter(e.id, q); }).length;
    var rate = scope.length ? Math.round((completed / scope.length) * 100) : 0;
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>Completion dashboard - " + escapeHtml(quarterShort(q)) + "</h3><p class='section-copy'>Real-time view of employee updates and manager check-in completion.</p></div><span class='status-pill " + (rate >= 80 ? "good" : "info") + "'>" + rate + "% complete</span></div>";
    html += "<div class='bar-list'>";
    scope.forEach(function (e) {
      var sheet = sheetOf(e.id);
      var score = averageProgressForEmployee(e.id, q);
      var ci = completionForQuarter(e.id, q);
      var actuals = sheet.goals.filter(function (g) { return achievement(g, q).actual !== ""; }).length;
      var updateRate = sheet.goals.length ? Math.round((actuals / sheet.goals.length) * 100) : 0;
      html += "<div class='person-row'><div class='mini-avatar'>" + escapeHtml(e.avatar) + "</div><div><div class='person-name'>" + escapeHtml(e.name) + "</div><div class='person-meta'>Achievement rows: " + actuals + "/" + sheet.goals.length + " | Avg progress: " + (score == null ? "-" : score + "%") + "</div><div class='weight-bar-shell' style='margin-top:8px'><div class='weight-bar' style='width:" + updateRate + "%'></div></div></div><span class='status-pill " + (ci ? "good" : "warn") + "'>" + (ci ? "Check-in done" : "Check-in pending") + "</span></div>";
    });
    html += "</div></div>";
    return html;
  }

  function renderCheckinGovernanceTable(q) {
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>Check-in governance table</h3><p class='section-copy'>Admin view of manager completion accountability.</p></div></div><div class='table-wrap'><table><thead><tr><th>Employee</th><th>Manager</th><th>Goal status</th><th>Achievement update</th><th>Manager comment</th><th>Completion date</th></tr></thead><tbody>";
    employees().forEach(function (e) {
      var sheet = sheetOf(e.id);
      var manager = getUser(e.managerId);
      var ci = completionForQuarter(e.id, q);
      var updated = sheet.goals.filter(function (g) { return achievement(g, q).actual !== ""; }).length;
      html += "<tr><td><strong>" + escapeHtml(e.name) + "</strong></td><td>" + escapeHtml(manager ? manager.name : "-") + "</td><td><span class='status-pill " + statusClass(sheet.status) + "'>" + escapeHtml(sheet.status) + "</span></td><td>" + updated + "/" + sheet.goals.length + " goals</td><td>" + (ci ? escapeHtml(ci.structured.summary || "Completed") : "-") + "</td><td>" + (ci ? formatDateTime(ci.completedAt) : "Pending") + "</td></tr>";
    });
    html += "</tbody></table></div></div>";
    return html;
  }

  function renderOrgHierarchyCard() {
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>Org hierarchy</h3><p class='section-copy'>Reporting lines derived from seeded Entra-like attributes.</p></div></div><div class='person-list'>";
    managers().forEach(function (m) {
      var team = teamOf(m.id);
      html += "<div class='person-row' style='grid-template-columns:auto 1fr auto'><div class='mini-avatar'>" + escapeHtml(m.avatar) + "</div><div><div class='person-name'>" + escapeHtml(m.name) + "</div><div class='person-meta'>" + escapeHtml(m.title) + " | " + team.length + " direct reports</div><div style='margin-top:8px'>" + team.map(function (e) { return "<span class='micro-pill info'>" + escapeHtml(e.name) + "</span>"; }).join(" ") + "</div></div><span class='status-pill info'>L1</span></div>";
    });
    html += "</div></div>";
    return html;
  }

  function renderEscalationMini() {
    var open = state.escalations.filter(function (e) { return e.status === "Open"; });
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>Escalation radar</h3><p class='section-copy'>Rule-triggered exceptions requiring follow-up.</p></div><span class='status-pill " + (open.length ? "warn" : "good") + "'>" + open.length + " open</span></div>";
    if (!open.length) return html + "<div class='success-box'>No open escalations.</div></div>";
    html += "<div class='person-list'>";
    open.slice(0, 5).forEach(function (e) {
      var employee = getUser(e.subjectUserId);
      html += "<div class='person-row' style='grid-template-columns:1fr auto'><div><div class='person-name'>" + escapeHtml(e.type) + "</div><div class='person-meta'>" + escapeHtml(employee ? employee.name : "-") + " | " + escapeHtml(e.message) + "</div></div><span class='micro-pill warn'>" + escapeHtml(e.level) + "</span></div>";
    });
    html += "</div></div>";
    return html;
  }

  function renderAuditMini() {
    var entries = state.audit.slice(0, 4);
    var html = "<div class='card'><div class='section-head'><div><h3 class='section-title'>Latest audit events</h3><p class='section-copy'>Recent governance trail entries.</p></div><button class='btn secondary small' onclick=\"Portal.setView('audit')\">Open</button></div><div class='person-list'>";
    entries.forEach(function (a) {
      var actor = getUser(a.actorId);
      html += "<div class='person-row' style='grid-template-columns:1fr auto'><div><div class='person-name'>" + escapeHtml(a.action) + "</div><div class='person-meta'>" + escapeHtml(actor ? actor.name : a.actorId) + " | " + formatDateTime(a.createdAt) + "</div></div><span class='micro-pill " + (a.afterLock ? "warn" : "info") + "'>" + (a.afterLock ? "After lock" : "Normal") + "</span></div>";
    });
    html += "</div></div>";
    return html;
  }

  function renderGoalDistributionMini() {
    var map = {};
    employees().forEach(function (e) {
      sheetOf(e.id).goals.forEach(function (g) { map[g.thrustArea] = (map[g.thrustArea] || 0) + 1; });
    });
    return "<div class='card'><div class='section-head'><div><h3 class='section-title'>Goal mix</h3><p class='section-copy'>Current goal count by thrust area.</p></div></div>" + renderBarMap(map) + "</div>";
  }

  function permissionCard(message) {
    return "<section class='card'><div class='error-box'><strong>Access restricted</strong><br>" + escapeHtml(message) + "</div></section>";
  }

  function setView(key) {
    currentView = key;
    localStorage.setItem(VIEW_KEY, currentView);
    render();
  }

  function switchUser(userId) {
    currentUserId = userId;
    var nav = navItemsFor(currentUser().role);
    if (!nav.some(function (item) { return item.key === currentView; })) currentView = "dashboard";
    localStorage.setItem(USER_KEY, currentUserId);
    localStorage.setItem(VIEW_KEY, currentView);
    toast("Journey switched", "Now viewing the portal as " + currentUser().name + " (" + currentUser().role + ").", "info");
    render();
  }

  function updateSetting(key, value) {
    state.settings[key] = value;
    addAudit("Updated cycle setting", "Cycle", key, key + " changed to " + value, false, [{ field: key, from: "", to: value }]);
    saveState();
    render();
  }

  function updateWindow(period, key, value) {
    var old = state.settings.windows[period][key];
    state.settings.windows[period][key] = value;
    addAudit("Updated schedule window", "Cycle Window", period, periodLabel(period) + " " + key + " changed.", false, [{ field: key, from: old, to: value }]);
    saveState();
    render();
  }

  function setUi(key, value) {
    state.ui[key] = value;
    saveState();
    render();
  }

  function addGoal() {
    var user = currentUser();
    if (user.role !== "Employee") return;
    addGoalToEmployee(user.id, false);
  }

  function adminAddGoal(employeeId) {
    addGoalToEmployee(employeeId, true);
  }

  function addGoalToEmployee(employeeId, adminMode) {
    var sheet = sheetOf(employeeId);
    if (sheet.goals.length >= 8) {
      toast("Goal limit reached", "An employee can have a maximum of 8 goals.", "warn");
      return;
    }
    if (!adminMode && !(sheet.status === "Draft" || sheet.status === "Returned")) {
      toast("Sheet is locked", "Goals cannot be added after submission or approval.", "warn");
      return;
    }
    var newGoal = goal(id("goal"), THRUST_AREAS[0], "New measurable goal", "Describe the business outcome, scope, and evidence of success.", "Numeric", "min", 100, "units", "2027-03-31", 10, false, null, null, {});
    sheet.goals.push(newGoal);
    sheet.version += 1;
    var afterLock = !!sheet.lockedAt;
    addAudit(adminMode ? "Admin added goal" : "Employee added goal", "Goal Sheet", sheet.id, "New goal added to " + getUser(employeeId).name + " sheet.", afterLock, []);
    saveState();
    render();
  }

  function deleteGoal(employeeId, goalId) {
    var sheet = sheetOf(employeeId);
    var before = sheet.goals.length;
    var target = sheet.goals.find(function (g) { return g.id === goalId; });
    if (!target) return;
    if (target.shared && currentUser().role !== "Admin") {
      toast("Shared KPI protected", "Only Admin / HR can remove a linked shared KPI.", "warn");
      return;
    }
    sheet.goals = sheet.goals.filter(function (g) { return g.id !== goalId; });
    sheet.version += before !== sheet.goals.length ? 1 : 0;
    addAudit("Deleted goal", "Goal", goalId, "Goal removed from " + getUser(employeeId).name + " sheet.", !!sheet.lockedAt, [{ field: "title", from: target.title, to: "deleted" }]);
    saveState();
    render();
  }

  function updateGoal(employeeId, goalId, field, value) {
    var sheet = sheetOf(employeeId);
    var goalItem = sheet.goals.find(function (g) { return g.id === goalId; });
    if (!goalItem) return;
    if (!canEditGoalField(sheet, goalItem, field) && currentUser().role !== "Admin") {
      toast("Field locked", "This field cannot be edited in the current workflow state.", "warn");
      render();
      return;
    }
    var old = goalItem[field];
    if (field === "weightage" || field === "target") value = toNumber(value);
    if (field === "uom") {
      if (value === "Timeline") goalItem.success = "timeline";
      if (value === "Zero-based") { goalItem.success = "zero"; goalItem.target = 0; goalItem.unit = goalItem.unit || "incidents"; }
      if (value === "%" && (goalItem.success === "timeline" || goalItem.success === "zero")) goalItem.success = "min";
      if (value === "Numeric" && (goalItem.success === "timeline" || goalItem.success === "zero")) goalItem.success = "min";
    }
    if (field === "success") {
      if (value === "zero") { goalItem.uom = "Zero-based"; goalItem.target = 0; }
      if (value === "timeline") goalItem.uom = "Timeline";
    }
    goalItem[field] = value;
    goalItem.updatedAt = nowIso();
    sheet.version += 1;
    addAudit("Changed goal field", "Goal", goalId, "Updated " + field + " on " + getUser(employeeId).name + " sheet.", !!sheet.lockedAt, [{ field: field, from: old, to: value }]);
    if (goalItem.shared && ["title", "description", "target", "uom", "success", "unit", "deadline"].indexOf(field) >= 0) propagateSharedDefinition(goalItem, field, value);
    saveState();
    render();
  }

  function propagateSharedDefinition(sourceGoal, field, value) {
    if (!sourceGoal.sharedGroupId) return;
    var group = state.sharedGroups.find(function (g) { return g.id === sourceGoal.sharedGroupId; });
    if (!group) return;
    group.linkedGoalIds.forEach(function (goalId) {
      var found = findGoal(goalId);
      if (found && found.goal.id !== sourceGoal.id) found.goal[field] = value;
    });
  }

  function submitGoalSheet() {
    var user = currentUser();
    var sheet = sheetOf(user.id);
    if (state.settings.activePeriod !== "goal") {
      toast("Goal setting is closed", "Submission is only allowed during the Goal Setting window.", "warn");
      return;
    }
    if (!(sheet.status === "Draft" || sheet.status === "Returned")) {
      toast("Already submitted", "This sheet is not editable for submission right now.", "info");
      return;
    }
    var validation = validateSheet(sheet);
    if (!validation.valid) {
      toast("Validation failed", validation.errors[0], "warn");
      render();
      return;
    }
    sheet.status = "Submitted";
    sheet.submittedAt = nowIso();
    sheet.returnedReason = "";
    sheet.version += 1;
    addAudit("Submitted goal sheet", "Goal Sheet", sheet.id, user.name + " submitted goal sheet for L1 approval.", false, []);
    if (user.managerId) addNotification(user.managerId, user.name + " submitted goals", "A goal sheet is waiting in your approval queue.", "info");
    saveState();
    toast("Submitted", "Your goal sheet has been sent to your L1 manager.", "info");
    render();
  }

  function approveSheet(employeeId) {
    var sheet = sheetOf(employeeId);
    var employee = getUser(employeeId);
    var validation = validateSheet(sheet);
    if (!validation.valid) {
      toast("Cannot approve", validation.errors[0], "warn");
      render();
      return;
    }
    sheet.status = "Approved";
    sheet.approvedAt = nowIso();
    sheet.lockedAt = sheet.lockedAt || nowIso();
    sheet.returnedReason = "";
    sheet.version += 1;
    addAudit("Approved and locked goal sheet", "Goal Sheet", sheet.id, employee.name + " goal sheet approved and locked.", !!sheet.lockedAt, []);
    addNotification(employeeId, "Goal sheet approved", "Your goals are locked. Updates are now limited to quarterly achievement windows.", "good");
    saveState();
    toast("Approved", employee.name + " goal sheet is locked.", "good");
    render();
  }

  function openReturnModal(employeeId) {
    var employee = getUser(employeeId);
    modalRoot.innerHTML = "<div class='modal-backdrop'><div class='modal-card'><div class='modal-head'><div><h3 class='modal-title'>Return " + escapeHtml(employee.name) + " goal sheet</h3><p class='modal-copy'>Add a clear rework reason. The employee can edit and resubmit during the goal-setting window.</p></div><button class='btn ghost small' onclick='Portal.closeModal()'>Close</button></div><label class='label'>Return reason</label><textarea id='return-reason' class='textarea'>Please rebalance weightage to 100 percent and clarify measurable targets.</textarea><div class='row-actions' style='margin-top:14px'><button class='btn danger' onclick=\"Portal.returnSheet('" + employeeId + "')\">Return for Rework</button><button class='btn secondary' onclick='Portal.closeModal()'>Cancel</button></div></div></div>";
  }

  function closeModal() {
    modalRoot.innerHTML = "";
  }

  function returnSheet(employeeId) {
    var reasonEl = document.getElementById("return-reason");
    var reason = reasonEl ? reasonEl.value : "Returned for rework.";
    var sheet = sheetOf(employeeId);
    var employee = getUser(employeeId);
    sheet.status = "Returned";
    sheet.returnedReason = reason;
    sheet.version += 1;
    addAudit("Returned goal sheet", "Goal Sheet", sheet.id, employee.name + " goal sheet returned for rework.", false, [{ field: "returnReason", from: "", to: reason }]);
    addNotification(employeeId, "Goals returned for rework", reason, "warn");
    closeModal();
    saveState();
    toast("Returned", employee.name + " can now revise and resubmit.", "warn");
    render();
  }

  function managerUpdateGoal(employeeId, goalId, field, value) {
    var sheet = sheetOf(employeeId);
    if (currentUser().role !== "Manager" && currentUser().role !== "Admin") return;
    if (sheet.status !== "Submitted" && currentUser().role !== "Admin") {
      toast("Not in approval", "Managers can edit targets and weightage only while a sheet is submitted.", "warn");
      render();
      return;
    }
    var goalItem = sheet.goals.find(function (g) { return g.id === goalId; });
    if (!goalItem) return;
    var old = goalItem[field];
    if (field === "target" || field === "weightage") value = toNumber(value);
    goalItem[field] = value;
    sheet.version += 1;
    addAudit("Manager inline edit", "Goal", goalId, "L1 edited " + field + " during approval review.", !!sheet.lockedAt, [{ field: field, from: old, to: value }]);
    saveState();
    render();
  }

  function adminUnlock(employeeId) {
    var sheet = sheetOf(employeeId);
    var employee = getUser(employeeId);
    var oldStatus = sheet.status;
    sheet.status = "Returned";
    sheet.returnedReason = "Admin exception unlock: update required after lock. Please revise and resubmit.";
    sheet.version += 1;
    addAudit("Admin unlocked locked goal sheet", "Goal Sheet", sheet.id, employee.name + " sheet unlocked by HR/admin exception.", true, [{ field: "status", from: oldStatus, to: sheet.status }]);
    addNotification(employeeId, "Goal sheet unlocked by HR", "An admin exception has opened your sheet for revision. Please resubmit after changes.", "warn");
    saveState();
    toast("Unlocked", employee.name + " sheet is now editable as Returned.", "warn");
    render();
  }

  function adminLock(employeeId) {
    var sheet = sheetOf(employeeId);
    var employee = getUser(employeeId);
    var validation = validateSheet(sheet);
    if (!validation.valid) {
      toast("Cannot lock", validation.errors[0], "warn");
      return;
    }
    var oldStatus = sheet.status;
    sheet.status = "Approved";
    sheet.approvedAt = nowIso();
    sheet.lockedAt = sheet.lockedAt || nowIso();
    sheet.version += 1;
    addAudit("Admin force locked goal sheet", "Goal Sheet", sheet.id, employee.name + " sheet locked by admin.", true, [{ field: "status", from: oldStatus, to: "Approved" }]);
    saveState();
    toast("Locked", employee.name + " sheet is approved and locked.", "good");
    render();
  }

  function updateAchievement(employeeId, goalId, q, field, value) {
    if (QUARTERS.indexOf(state.settings.activePeriod) < 0 || state.settings.activePeriod !== q) {
      toast("Window locked", "Achievement capture is allowed only for the active quarterly window.", "warn");
      render();
      return;
    }
    var sheet = sheetOf(employeeId);
    var goalItem = sheet.goals.find(function (g) { return g.id === goalId; });
    if (!goalItem) return;
    if (goalItem.shared && goalItem.sharedPrimaryOwnerId !== employeeId) {
      toast("Synced shared KPI", "Only the primary owner can update actual achievement for this shared KPI.", "info");
      render();
      return;
    }
    var a = achievement(goalItem, q);
    var old = a[field];
    if (field === "actual") value = value === "" ? "" : toNumber(value);
    a[field] = value;
    a.updatedAt = nowIso();
    if (field === "status" && value === "Completed" && !a.completionDate) a.completionDate = state.settings.currentDate;
    if (field === "status" && value !== "Completed") a.completionDate = a.completionDate || "";
    addAudit("Updated quarterly achievement", "Goal", goalId, getUser(employeeId).name + " updated " + quarterShort(q) + " " + field + ".", !!sheet.lockedAt, [{ field: field, from: old == null ? "" : old, to: value }]);
    if (goalItem.shared && goalItem.sharedPrimaryOwnerId === employeeId) syncSharedAchievement(goalItem, q);
    saveState();
    render();
  }

  function syncSharedAchievement(primaryGoal, q) {
    if (!primaryGoal.sharedGroupId) return;
    var group = state.sharedGroups.find(function (g) { return g.id === primaryGoal.sharedGroupId; });
    if (!group) return;
    var source = achievement(primaryGoal, q);
    group.linkedGoalIds.forEach(function (goalId) {
      var found = findGoal(goalId);
      if (!found || found.goal.id === primaryGoal.id) return;
      found.goal.achievements[q] = {
        actual: source.actual,
        status: source.status,
        updatedAt: source.updatedAt,
        comment: "Synced from " + (getUser(primaryGoal.sharedPrimaryOwnerId) ? getUser(primaryGoal.sharedPrimaryOwnerId).name : "primary owner") + ".",
        completionDate: source.completionDate || ""
      };
    });
    addAudit("Synced shared KPI achievement", "Shared KPI", group.id, group.title + " actuals synced from primary owner to linked sheets.", true, []);
  }

  function saveStateOnly() {
    saveState();
    toast("Saved", "Your latest updates are stored in this browser demo.", "good");
  }

  function setManagerCheckEmployee(employeeId) {
    state.ui.managerCheckEmployeeId = employeeId;
    saveState();
    render();
  }

  function setManagerCheckQuarter(q) {
    state.ui.managerCheckQuarter = q;
    saveState();
    render();
  }

  function openManagerCheckin(employeeId, q) {
    state.ui.managerCheckEmployeeId = employeeId;
    state.ui.managerCheckQuarter = q;
    currentView = "checkins";
    saveState();
    render();
  }

  function getOrCreateCheckin(employeeId, q) {
    var existing = state.checkins.find(function (item) { return item.employeeId === employeeId && item.quarter === q; });
    if (existing) return existing;
    var managerId = getUser(employeeId).managerId;
    var ci = { id: id("ci"), employeeId: employeeId, managerId: managerId, quarter: q, completedAt: "", structured: { summary: "", wins: "", blockers: "", support: "", next: "" } };
    state.checkins.push(ci);
    return ci;
  }

  function updateCheckinDraft(employeeId, q, field, value) {
    var ci = getOrCreateCheckin(employeeId, q);
    ci.structured[field] = value;
    saveState();
  }

  function saveCheckin(employeeId, q, complete) {
    var ci = getOrCreateCheckin(employeeId, q);
    if (complete) {
      ci.completedAt = nowIso();
      addAudit("Completed manager check-in", "Check-in", ci.id, currentUser().name + " completed " + quarterShort(q) + " check-in for " + getUser(employeeId).name + ".", false, []);
      addNotification(employeeId, quarterShort(q) + " check-in completed", "Your manager added structured feedback and next actions.", "good");
      toast("Check-in completed", getUser(employeeId).name + " now shows complete for " + quarterShort(q) + ".", "good");
    } else {
      addAudit("Saved manager check-in draft", "Check-in", ci.id, currentUser().name + " saved a draft check-in comment.", false, []);
      toast("Draft saved", "Structured check-in notes were saved.", "info");
    }
    saveState();
    render();
  }

  function createSharedGoal() {
    var user = currentUser();
    if (user.role !== "Manager" && user.role !== "Admin") return;
    var titleEl = document.getElementById("shared-title");
    var targetEl = document.getElementById("shared-target");
    var weightEl = document.getElementById("shared-weight");
    var title = titleEl ? titleEl.value.trim() : "";
    var target = targetEl ? toNumber(targetEl.value) : 0;
    var defaultWeight = weightEl ? toNumber(weightEl.value, 10) : 10;
    var thrust = document.getElementById("shared-thrust").value;
    var uom = document.getElementById("shared-uom").value;
    var success = document.getElementById("shared-success").value;
    var unit = document.getElementById("shared-unit").value;
    var deadline = document.getElementById("shared-deadline").value;
    var primaryId = document.getElementById("shared-primary").value;
    var description = document.getElementById("shared-description").value.trim() || "Shared departmental KPI pushed by manager/admin.";
    var recipients = Array.prototype.slice.call(document.querySelectorAll(".shared-recipient:checked")).map(function (el) { return el.value; });
    if (recipients.indexOf(primaryId) < 0) recipients.push(primaryId);
    if (!title) {
      toast("Missing title", "Enter a shared KPI title before pushing.", "warn");
      return;
    }
    if (defaultWeight < 10) {
      toast("Weightage too low", "Default shared KPI weightage must be at least 10 percent.", "warn");
      return;
    }
    var blocked = recipients.filter(function (empId) { return sheetOf(empId).goals.length >= 8; });
    if (blocked.length) {
      toast("Cannot push KPI", "One or more selected employees already have 8 goals.", "warn");
      return;
    }
    var groupId = id("sg");
    var linkedGoalIds = [];
    recipients.forEach(function (empId) {
      var sheet = sheetOf(empId);
      var g = goal(id("g-shared"), thrust, title, description, uom, success, success === "zero" || uom === "Zero-based" ? 0 : target, unit, deadline, defaultWeight, true, groupId, primaryId, {});
      sheet.goals.push(g);
      sheet.version += 1;
      linkedGoalIds.push(g.id);
      addNotification(empId, "Shared KPI added", title + " was pushed to your goal sheet. You may adjust weightage only.", "info");
    });
    state.sharedGroups.unshift({ id: groupId, title: title, createdBy: user.id, createdAt: nowIso(), department: user.department, primaryOwnerId: primaryId, linkedGoalIds: linkedGoalIds, target: target, uom: unit || uom, success: success, description: description });
    addAudit("Created shared KPI", "Shared KPI", groupId, title + " pushed to " + recipients.length + " employees.", false, []);
    saveState();
    toast("Shared KPI pushed", title + " was added to " + recipients.length + " goal sheets.", "good");
    render();
  }

  function setReportQuarter(q) {
    state.ui.reportQuarter = q;
    saveState();
    render();
  }

  function setReportSearch(value) {
    state.ui.reportSearch = value;
    saveState();
    render();
  }

  function rowsToCsv(rows) {
    var headers = ["Employee", "Manager", "Department", "Goal", "Thrust Area", "UoM", "Planned Target", "Weightage", "Actual", "Status", "Score", "Check-in"];
    var lines = [headers.join(",")];
    rows.forEach(function (row) {
      lines.push([row.employee, row.manager, row.department, row.goal, row.thrust, row.uom, row.target, row.weightage, row.actual, row.status, row.score, row.checkin].map(csvEscape).join(","));
    });
    return lines.join("\n");
  }

  function csvEscape(value) {
    var s = String(value == null ? "" : value);
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function downloadText(filename, mime, text) {
    var blob = new Blob([text], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportCsv() {
    var rows = reportRows(accessibleEmployees(currentUser()), state.ui.reportQuarter || activeQuarter());
    downloadText("achievement-report-" + (state.ui.reportQuarter || activeQuarter()) + ".csv", "text/csv;charset=utf-8", rowsToCsv(rows));
    addAudit("Exported achievement report", "Report", state.ui.reportQuarter || activeQuarter(), currentUser().name + " exported CSV achievement report.", false, []);
    saveState();
    toast("CSV exported", "Achievement report downloaded.", "good");
  }

  function exportExcel() {
    var rows = reportRows(accessibleEmployees(currentUser()), state.ui.reportQuarter || activeQuarter());
    var table = "<table><thead><tr><th>Employee</th><th>Manager</th><th>Department</th><th>Goal</th><th>Thrust Area</th><th>UoM</th><th>Planned Target</th><th>Weightage</th><th>Actual</th><th>Status</th><th>Score</th><th>Check-in</th></tr></thead><tbody>";
    rows.forEach(function (row) {
      table += "<tr><td>" + escapeHtml(row.employee) + "</td><td>" + escapeHtml(row.manager) + "</td><td>" + escapeHtml(row.department) + "</td><td>" + escapeHtml(row.goal) + "</td><td>" + escapeHtml(row.thrust) + "</td><td>" + escapeHtml(row.uom) + "</td><td>" + escapeHtml(row.target) + "</td><td>" + escapeHtml(row.weightage) + "</td><td>" + escapeHtml(row.actual) + "</td><td>" + escapeHtml(row.status) + "</td><td>" + escapeHtml(row.score) + "</td><td>" + escapeHtml(row.checkin) + "</td></tr>";
    });
    table += "</tbody></table>";
    downloadText("achievement-report-" + (state.ui.reportQuarter || activeQuarter()) + ".xls", "application/vnd.ms-excel;charset=utf-8", table);
    addAudit("Exported achievement report", "Report", state.ui.reportQuarter || activeQuarter(), currentUser().name + " exported Excel-compatible achievement report.", false, []);
    saveState();
    toast("Excel exported", "Excel-compatible report downloaded.", "good");
  }

  function updateEscalationRule(key, value) {
    var old = state.settings.escalationRules[key];
    state.settings.escalationRules[key] = toNumber(value);
    addAudit("Updated escalation rule", "Escalation Rule", key, key + " threshold changed.", false, [{ field: key, from: old, to: value }]);
    saveState();
    render();
  }

  function runEscalationScan() {
    var created = 0;
    var r = state.settings.escalationRules;
    var today = state.settings.currentDate;
    if (state.settings.activePeriod === "goal") {
      var open = state.settings.windows.goal.opens;
      employees().forEach(function (e) {
        var sheet = sheetOf(e.id);
        if ((sheet.status === "Draft" || sheet.status === "Returned") && daysBetween(open, today) >= r.submissionDays) {
          created += createEscalation("Goal submission overdue", e.id, e.managerId, daysBetween(open, today) >= r.hrEscalationDays ? "HR" : "Employee", "Goal sheet has not been submitted within the configured threshold.");
        }
        if (sheet.status === "Submitted" && sheet.submittedAt && daysBetween(sheet.submittedAt, today) >= r.approvalDays) {
          created += createEscalation("Manager approval overdue", e.id, e.managerId, daysBetween(sheet.submittedAt, today) >= r.hrEscalationDays ? "HR" : "Manager", "Submitted goal sheet is waiting for L1 approval.");
        }
      });
    }
    if (QUARTERS.indexOf(state.settings.activePeriod) >= 0) {
      var q = state.settings.activePeriod;
      var qOpen = state.settings.windows[q].opens;
      employees().forEach(function (e) {
        if (!completionForQuarter(e.id, q) && daysBetween(qOpen, today) >= r.checkinDays) {
          created += createEscalation("Quarterly check-in overdue", e.id, e.managerId, daysBetween(qOpen, today) >= r.hrEscalationDays ? "HR" : "Manager", quarterShort(q) + " manager check-in is not complete within the configured window.");
        }
      });
    }
    addAudit("Ran escalation scan", "Escalations", state.settings.activePeriod, "Admin scan created " + created + " new escalation(s).", false, []);
    saveState();
    toast("Escalation scan complete", created + " new escalation(s) created.", created ? "warn" : "good");
    render();
  }

  function createEscalation(type, employeeId, managerId, level, message) {
    var already = state.escalations.some(function (e) { return e.type === type && e.subjectUserId === employeeId && e.status === "Open"; });
    if (already) return 0;
    var esc = { id: id("esc"), createdAt: nowIso(), type: type, subjectUserId: employeeId, managerId: managerId, level: level, status: "Open", message: message };
    state.escalations.unshift(esc);
    addNotification(employeeId, type, message, "warn");
    if (managerId) addNotification(managerId, type + " - " + getUser(employeeId).name, message, "warn");
    addNotification("admin-priya", type, getUser(employeeId).name + ": " + message, "warn");
    return 1;
  }

  function updateIntegration(key, value) {
    var old = state.settings.integrations[key];
    state.settings.integrations[key] = value;
    addAudit("Updated integration setting", "Integration", key, key + " changed.", false, [{ field: key, from: old, to: value }]);
    saveState();
    render();
  }

  function markNotificationsRead() {
    var user = currentUser();
    state.notifications.forEach(function (n) {
      if (user.role === "Admin" || n.userId === user.id) n.read = true;
    });
    saveState();
    render();
  }

  window.Portal = {
    setView: setView,
    switchUser: switchUser,
    resetState: resetState,
    updateSetting: updateSetting,
    updateWindow: updateWindow,
    setUi: setUi,
    addGoal: addGoal,
    adminAddGoal: adminAddGoal,
    deleteGoal: deleteGoal,
    updateGoal: updateGoal,
    submitGoalSheet: submitGoalSheet,
    approveSheet: approveSheet,
    openReturnModal: openReturnModal,
    closeModal: closeModal,
    returnSheet: returnSheet,
    managerUpdateGoal: managerUpdateGoal,
    adminUnlock: adminUnlock,
    adminLock: adminLock,
    updateAchievement: updateAchievement,
    saveStateOnly: saveStateOnly,
    setManagerCheckEmployee: setManagerCheckEmployee,
    setManagerCheckQuarter: setManagerCheckQuarter,
    openManagerCheckin: openManagerCheckin,
    updateCheckinDraft: updateCheckinDraft,
    saveCheckin: saveCheckin,
    createSharedGoal: createSharedGoal,
    setReportQuarter: setReportQuarter,
    setReportSearch: setReportSearch,
    exportCsv: exportCsv,
    exportExcel: exportExcel,
    updateEscalationRule: updateEscalationRule,
    runEscalationScan: runEscalationScan,
    updateIntegration: updateIntegration,
    markNotificationsRead: markNotificationsRead
  };

  render();
}());
