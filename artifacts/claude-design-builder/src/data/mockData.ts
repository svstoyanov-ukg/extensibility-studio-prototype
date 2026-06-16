export type RegistryAssetType =
  | "Trigger"
  | "Action"
  | "Rule"
  | "Data Model"
  | "API"
  | "Workflow"
  | "AI Agent"
  | "MCP Server";

export type RegistryAsset = {
  id: string;
  name: string;
  description: string;
  type: RegistryAssetType;
  status: string;
  tags: string[];
  domain: string;
};

export type LabelConfig = {
  text: string;
  color: string;
  font: string;
  size: number;
};

export const UKG = {
  sherpa: "#005151",
  volt: "#E5FF1E",
  turquoise: "#3AD7C5",
  white: "#FFFFFF",
  ink: "#0F2E2E",
} as const;

export const FONT_OPTIONS: { label: string; value: string }[] = [
  { label: "DM Sans", value: "'DM Sans', sans-serif" },
  { label: "Inter", value: "'Inter', sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Menlo (Mono)", value: "Menlo, monospace" },
];

export const REGISTRY_DOMAINS = [
  "Core HR",
  "Compensation",
  "Payroll",
  "Benefits",
  "Time & Attendance",
  "Scheduling",
  "Workforce Management",
  "Talent Management",
  "Learning & Development",
  "Platform",
] as const;

export const REGISTRY_TYPE_TABS: { label: string; types: RegistryAssetType[] }[] = [
  { label: "All", types: [] },
  { label: "Triggers", types: ["Trigger", "Action"] },
  { label: "Rules", types: ["Rule"] },
  { label: "Data Models", types: ["Data Model"] },
  { label: "APIs", types: ["API"] },
  { label: "Workflows", types: ["Workflow"] },
  { label: "AI Agents", types: ["AI Agent"] },
  { label: "MCP Servers", types: ["MCP Server"] },
];

export const REGISTRY_ASSETS: RegistryAsset[] = [
  // Core HR (7)
  {
    id: "people-persons-api",
    name: "People - Persons API",
    description: "Full lifecycle management of person records including bulk operations, extension data, delegations, and more",
    type: "API",
    status: "Stable",
    tags: ["rest", "persons", "bulk", "extension", "delegation"],
    domain: "Core HR",
  },
  {
    id: "pfds-person",
    name: "PFDS Person",
    description: "PeopleFabric Data Service person entity. Hierarchical record covering identity, contact, national ID, and more",
    type: "Data Model",
    status: "Stable",
    tags: ["pfds", "denodo", "person", "identity"],
    domain: "Core HR",
  },
  {
    id: "pfds-position",
    name: "PFDS Position",
    description: "PeopleFabric Data Service position entity. Effective-dated job position with organizational hierarchy, FTE, and more",
    type: "Data Model",
    status: "Stable",
    tags: ["pfds", "denodo", "position", "fte"],
    domain: "Core HR",
  },
  {
    id: "worker-onboarding-trigger",
    name: "Worker Onboarding Trigger",
    description: "Fires when a new worker is hired and their record is activated in the system",
    type: "Trigger",
    status: "Stable",
    tags: ["event", "onboarding", "hire"],
    domain: "Core HR",
  },
  {
    id: "update-worker-profile",
    name: "Update Worker Profile",
    description: "Update a worker's personal and employment profile fields with audit trail",
    type: "Action",
    status: "Stable",
    tags: ["write", "profile", "core-hr"],
    domain: "Core HR",
  },
  {
    id: "organizations-api",
    name: "Organizations API",
    description: "Read and manage organizational units, hierarchies, and reporting structures",
    type: "API",
    status: "Stable",
    tags: ["rest", "org", "hierarchy"],
    domain: "Core HR",
  },
  {
    id: "employee-records-agent",
    name: "Employee Records Agent",
    description: "AI assistant that answers questions and drafts updates across employee records",
    type: "AI Agent",
    status: "Stable",
    tags: ["ai", "records", "assistant"],
    domain: "Core HR",
  },

  // Compensation (5)
  {
    id: "update-employee-pay",
    name: "Update Employee Pay",
    description: "Update an employee's base pay with reason code and effective date",
    type: "Action",
    status: "Stable",
    tags: ["write", "compensation"],
    domain: "Compensation",
  },
  {
    id: "compensation-api",
    name: "Compensation API",
    description: "Access and manage salary, bonus, and total compensation records",
    type: "API",
    status: "Stable",
    tags: ["rest", "comp", "salary"],
    domain: "Compensation",
  },
  {
    id: "pay-equity-rule",
    name: "Pay Equity Rule",
    description: "Evaluates proposed pay changes against equity bands and compliance thresholds",
    type: "Rule",
    status: "Stable",
    tags: ["equity", "compliance", "comp"],
    domain: "Compensation",
  },
  {
    id: "merit-increase-trigger",
    name: "Merit Increase Trigger",
    description: "Fires at the start of a merit cycle to initiate compensation review workflows",
    type: "Trigger",
    status: "Stable",
    tags: ["event", "merit", "cycle"],
    domain: "Compensation",
  },
  {
    id: "compensation-statement-model",
    name: "Compensation Statement Model",
    description: "Structured total rewards statement combining base, variable, and benefits value",
    type: "Data Model",
    status: "Stable",
    tags: ["comp", "statement", "rewards"],
    domain: "Compensation",
  },

  // Time & Attendance (5)
  {
    id: "timekeeping-api",
    name: "Timekeeping API",
    description: "Access punch records, time entries, and attendance data",
    type: "API",
    status: "Stable",
    tags: ["rest", "punches", "timekeeping"],
    domain: "Time & Attendance",
  },
  {
    id: "overtime-eligibility-rule",
    name: "Overtime Eligibility Rule",
    description: "Determines overtime eligibility based on hours worked and FLSA classification",
    type: "Rule",
    status: "Stable",
    tags: ["overtime", "flsa", "compliance"],
    domain: "Time & Attendance",
  },
  {
    id: "clock-inout-trigger",
    name: "Clock In/Out Trigger",
    description: "Fires whenever a worker records a punch event at a terminal or device",
    type: "Trigger",
    status: "Stable",
    tags: ["event", "punch", "clock"],
    domain: "Time & Attendance",
  },
  {
    id: "attendance-mcp-server",
    name: "Attendance MCP Server",
    description: "Model Context Protocol server exposing attendance lookups and exception tools",
    type: "MCP Server",
    status: "Stable",
    tags: ["mcp", "attendance", "tools"],
    domain: "Time & Attendance",
  },
  {
    id: "timecard-data-model",
    name: "Timecard Data Model",
    description: "Daily and weekly timecard entity aggregating punches, breaks, and worked hours",
    type: "Data Model",
    status: "Stable",
    tags: ["timecard", "hours", "model"],
    domain: "Time & Attendance",
  },

  // PTO / Leave Management (Time & Attendance)
  {
    id: "pto-request",
    name: "PTORequest",
    description: "Core PTO request data model capturing employee, date range, type, days, and approval status",
    type: "Data Model",
    status: "Stable",
    tags: ["pto", "leave", "request"],
    domain: "Time & Attendance",
  },
  {
    id: "pto-balance",
    name: "PTO Balance",
    description: "Tracks accrued, used, and remaining paid time off balances per employee and accrual period",
    type: "Data Model",
    status: "Stable",
    tags: ["pto", "balance", "accrual"],
    domain: "Time & Attendance",
  },
  {
    id: "validate-pto-request",
    name: "validatePTORequest",
    description: "Validates a PTO request against remaining balance, location rules, and maximum allowed days",
    type: "Rule",
    status: "Stable",
    tags: ["pto", "validation", "balance"],
    domain: "Time & Attendance",
  },
  {
    id: "get-allowed-pto-types",
    name: "getAllowedPTOTypes",
    description: "Returns the PTO types available to an employee based on their location and policy",
    type: "Rule",
    status: "Stable",
    tags: ["pto", "location", "policy"],
    domain: "Time & Attendance",
  },
  {
    id: "pto-approval-process",
    name: "PTOApprovalProcess",
    description: "Routes a submitted PTO request through manager approval and updates request status",
    type: "Workflow",
    status: "Stable",
    tags: ["pto", "approval", "process"],
    domain: "Time & Attendance",
  },
  {
    id: "pto-notify-manager",
    name: "PTONotifyManager",
    description: "Notifies the assigned manager when an employee submits a new PTO request",
    type: "Workflow",
    status: "Stable",
    tags: ["pto", "notification", "manager"],
    domain: "Time & Attendance",
  },

  // Scheduling (5)
  {
    id: "assign-shift-coverage",
    name: "Assign Shift Coverage",
    description: "Assign an employee to cover an open shift with notification",
    type: "Action",
    status: "Stable",
    tags: ["write", "scheduling", "staffing"],
    domain: "Scheduling",
  },
  {
    id: "pfds-schedule",
    name: "PFDS Schedule",
    description: "PeopleFabric Data Service BI report schedule entity. Represents a scheduled delivery of a report or more",
    type: "Data Model",
    status: "Stable",
    tags: ["pfds", "denodo", "schedule"],
    domain: "Scheduling",
  },
  {
    id: "shift-swap-rule",
    name: "Shift Swap Rule",
    description: "Validates shift swap requests against skills, overtime, and coverage requirements",
    type: "Rule",
    status: "Stable",
    tags: ["swap", "scheduling", "eligibility"],
    domain: "Scheduling",
  },
  {
    id: "schedule-published-trigger",
    name: "Schedule Published Trigger",
    description: "Fires when a manager publishes a schedule for an upcoming period",
    type: "Trigger",
    status: "Stable",
    tags: ["event", "schedule", "publish"],
    domain: "Scheduling",
  },
  {
    id: "scheduling-optimization-agent",
    name: "Scheduling Optimization Agent",
    description: "AI agent that proposes optimized shift assignments balancing demand and preferences",
    type: "AI Agent",
    status: "Stable",
    tags: ["ai", "schedule", "optimize"],
    domain: "Scheduling",
  },

  // Workforce Management (3)
  {
    id: "workforce-analytics-api",
    name: "Workforce Analytics API",
    description: "Query aggregated workforce metrics including headcount, turnover, and productivity",
    type: "API",
    status: "Stable",
    tags: ["rest", "analytics", "wfm"],
    domain: "Workforce Management",
  },
  {
    id: "labor-forecast-agent",
    name: "Labor Forecast Agent",
    description: "AI agent that forecasts labor demand from historical volume and seasonality",
    type: "AI Agent",
    status: "Stable",
    tags: ["ai", "forecast", "labor"],
    domain: "Workforce Management",
  },
  {
    id: "headcount-threshold-rule",
    name: "Headcount Threshold Rule",
    description: "Raises an alert when headcount crosses budgeted thresholds for a unit",
    type: "Rule",
    status: "Stable",
    tags: ["headcount", "threshold", "alert"],
    domain: "Workforce Management",
  },

  // Platform (2)
  {
    id: "platform-events-mcp-server",
    name: "Platform Events MCP Server",
    description: "Model Context Protocol server for subscribing to and emitting platform events",
    type: "MCP Server",
    status: "Stable",
    tags: ["mcp", "events", "platform"],
    domain: "Platform",
  },
  {
    id: "notification-trigger",
    name: "Notification Trigger",
    description: "Fires a platform notification to targeted users or roles based on an event",
    type: "Trigger",
    status: "Stable",
    tags: ["event", "notify", "platform"],
    domain: "Platform",
  },
];

export const MOCK_DATA = {
  prompt: `I have a Global PTO Request app with three audiences:

EMPLOYEE VIEW:
- Shows personal PTO balance from getPTOBalance function
- Form to submit request: date range, type (filtered by location rules), comments
- Request type dropdown changes based on locationCode field from employee identity
- Shows history of their past requests
- Can only submit if remaining balance > requested days (validate with rule)
- On submit, triggers workflow to notify manager

MANAGER VIEW:
- Shows team's pending PTO requests from getManagerTeam function
- Can filter by status or team member
- Can approve/deny each request with comments
- Approval workflow triggers completion

ADMIN/HR VIEW:
- Shows all company PTO requests
- Filterable by location, status, approval state
- Compliance reporting section (summary by location and accrual period)
- View-only, no actions

All three audiences access the same app. Use the design system.
The UI should be 90% view with minimal actions (submit, approve/deny, that's it).`,
  refine: {
    defaultColors: { primary: "#005151", success: "#3AD7C5", warning: "#E5FF1E", error: "#D1242F" },
    defaultLabels: {
      ptoBalance: { text: "Your PTO Balance", color: "#005151", font: "'DM Sans', sans-serif", size: 20 },
      ptoType: { text: "Type of Leave", color: "#1E293B", font: "'DM Sans', sans-serif", size: 14 },
      submitButton: { text: "Request Time Off", color: "#005151", font: "'DM Sans', sans-serif", size: 14 },
    } as Record<"ptoBalance" | "ptoType" | "submitButton", LabelConfig>,
    defaultSpacing: "default",
  },
  test: {
    testingResults: { rolesCovered: ["employee", "manager", "admin"], testsCasesPassed: 12, testCasesFailed: 0, deploymentVersion: "26.06.06.01", featureToggleEnabled: false },
    generatedCode: {
      html: '<div class="pto-app">...</div>',
      css: ".pto-app { ... }",
      javascript: "function initPTOApp() { ... }",
      manifest: JSON.stringify(
        {
          name: "Global PTO Request",
          version: "1.0.0",
          runtime: "ukg-extensibility-pages",
          entry: "index.html",
          roles: ["employee", "manager", "admin"],
          theme: { primary: "#005151", accent: "#3AD7C5", highlight: "#E5FF1E", font: "DM Sans" },
        },
        null,
        2
      ),
    },
  },
};

/* ------------------------------------------------------------------ */
/* Slash commands — quick prompt templates for the build chat input    */
/* ------------------------------------------------------------------ */

export type PromptCommand = {
  command: string;
  label: string;
  description: string;
  template: string;
};

export const PROMPT_COMMANDS: PromptCommand[] = [
  {
    command: "/employee-view",
    label: "Employee view",
    description: "Describe the employee role view",
    template: `EMPLOYEE VIEW:
- Shows personal PTO balance from getPTOBalance function
- Form to submit request: date range, type (filtered by location rules), comments
- Request type dropdown changes based on locationCode field from employee identity
- Shows history of their past requests
- Can only submit if remaining balance > requested days (validate with rule)
- On submit, triggers workflow to notify manager`,
  },
  {
    command: "/manager-view",
    label: "Manager view",
    description: "Describe the manager role view",
    template: `MANAGER VIEW:
- Shows team's pending PTO requests from getManagerTeam function
- Can filter by status or team member
- Can approve/deny each request with comments
- Approval workflow triggers completion`,
  },
  {
    command: "/admin-view",
    label: "Admin / HR view",
    description: "Describe the admin/HR role view",
    template: `ADMIN/HR VIEW:
- Shows all company PTO requests
- Filterable by location, status, approval state
- Compliance reporting section (summary by location and accrual period)
- View-only, no actions`,
  },
  {
    command: "/full-app",
    label: "Full app brief",
    description: "Insert the complete multi-audience brief",
    template: MOCK_DATA.prompt,
  },
  {
    command: "/validation-rule",
    label: "Add a validation rule",
    description: "Constrain submit with a rule",
    template: `Add a validation rule: only allow submit when the request passes validatePTORequest (remaining balance covers the requested days and the dates obey location policy). Show an inline error when it fails.`,
  },
];
