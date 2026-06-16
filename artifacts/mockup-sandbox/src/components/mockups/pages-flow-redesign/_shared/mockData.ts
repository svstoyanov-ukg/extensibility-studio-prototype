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

// ---------------------------------------------------------------------------
// Redesign: plain-language layer
// Maps intimidating registry jargon to goal-oriented language for the
// intent-first entry. The technical names are kept as a muted subtitle so
// power users keep the mapping (progressive disclosure).
// ---------------------------------------------------------------------------

export const PLAIN_LABELS: Record<string, { plain: string; blurb: string }> = {
  "pto-request": { plain: "Time-off requests", blurb: "Stores each request your team submits" },
  "pto-balance": { plain: "Time-off balances", blurb: "Tracks how many days each person has left" },
  "validate-pto-request": { plain: "Balance check", blurb: "Blocks requests that go over someone's balance" },
  "get-allowed-pto-types": { plain: "Eligible leave types", blurb: "Shows only the leave types a person can take" },
  "people-persons-api": { plain: "Employee directory", blurb: "Pulls in names, managers, and locations" },
  "timekeeping-api": { plain: "Timekeeping", blurb: "Connects to punches and worked hours" },
  "pto-approval-process": { plain: "Approval routing", blurb: "Sends each request to the right manager" },
  "pto-notify-manager": { plain: "Manager alerts", blurb: "Notifies the manager when a request comes in" },
};

export type BlockGroupKind = "data" | "rules" | "connect" | "automate";

// Recommended blocks grouped by the job they do, in plain language. Proximity:
// related blocks sit together under a purpose header instead of a flat list.
export const BLOCK_GROUPS: {
  kind: BlockGroupKind;
  title: string;
  subtitle: string;
  assetIds: string[];
}[] = [
  { kind: "data", title: "Store information", subtitle: "Where your page keeps its data", assetIds: ["pto-request", "pto-balance"] },
  { kind: "rules", title: "Apply your rules", subtitle: "Policies the page enforces automatically", assetIds: ["validate-pto-request", "get-allowed-pto-types"] },
  { kind: "connect", title: "Connect to UKG", subtitle: "Live data from systems you already use", assetIds: ["people-persons-api", "timekeeping-api"] },
  { kind: "automate", title: "Automate the steps", subtitle: "What happens after someone hits submit", assetIds: ["pto-approval-process", "pto-notify-manager"] },
];

// Plain-language names for the technical registry "type" column.
export const TYPE_PLAIN: Record<RegistryAssetType, string> = {
  Trigger: "Event",
  Action: "Action",
  Rule: "Rule",
  "Data Model": "Data",
  API: "Connection",
  Workflow: "Automation",
  "AI Agent": "AI assistant",
  "MCP Server": "Tool server",
};

export function plainName(asset: RegistryAsset): string {
  return PLAIN_LABELS[asset.id]?.plain ?? asset.name;
}

export function plainBlurb(asset: RegistryAsset): string {
  return PLAIN_LABELS[asset.id]?.blurb ?? asset.description;
}

// ---------------------------------------------------------------------------
// Redesign · Comprehension layer (Phase 2)
// Provenance, connection state, plain-language logic previews, the
// agents-vs-automations explainer, and conflict detection.
// ---------------------------------------------------------------------------

// Provenance: which UKG product + module a building block comes from. Answers
// the user's "where does this come from?" question in plain product terms.
const DOMAIN_PRODUCT: Record<string, string> = {
  "Core HR": "UKG Pro",
  Compensation: "UKG Pro",
  Payroll: "UKG Pro",
  Benefits: "UKG Pro",
  "Talent Management": "UKG Pro",
  "Learning & Development": "UKG Pro Learning",
  "Time & Attendance": "UKG Pro WFM",
  Scheduling: "UKG Pro WFM",
  "Workforce Management": "UKG Pro WFM",
  Platform: "UKG Platform",
};

export function assetSource(asset: RegistryAsset): { product: string; module: string } {
  return {
    product: DOMAIN_PRODUCT[asset.domain] ?? "UKG Platform",
    module: asset.domain,
  };
}

// Only blocks that reach into a live system have a connection state. Data,
// rules, and automations are built in and always available.
export function needsConnection(asset: RegistryAsset): boolean {
  return asset.type === "API" || asset.type === "MCP Server";
}

// Timekeeping starts disconnected so the "Connect" affordance is visible on a
// recommended block out of the box.
export const DEFAULT_DISCONNECTED_IDS = ["timekeeping-api"];

// Plain-language "what this actually does" logic, visualised per type.
export type LogicSpec =
  | { kind: "workflow"; summary: string; steps: { title: string; detail: string }[] }
  | { kind: "rule"; summary: string; conditions: { when: string; then: string }[] }
  | { kind: "agent"; summary: string; capabilities: string[] }
  | { kind: "data"; summary: string; fields: { name: string; desc: string }[] }
  | { kind: "connection"; summary: string; provides: string[] }
  | { kind: "event"; summary: string; triggersWhen: string; then: string[] };

export const ASSET_LOGIC: Record<string, LogicSpec> = {
  "pto-request": {
    kind: "data",
    summary: "One record per time-off request your team submits.",
    fields: [
      { name: "Employee", desc: "Who is requesting time off" },
      { name: "Dates", desc: "The start and end of the request" },
      { name: "Leave type", desc: "Vacation, sick, personal, and so on" },
      { name: "Days", desc: "How many days the request covers" },
      { name: "Status", desc: "Pending, approved, or denied" },
    ],
  },
  "pto-balance": {
    kind: "data",
    summary: "How many days each person has, kept per accrual period.",
    fields: [
      { name: "Employee", desc: "Who the balance belongs to" },
      { name: "Accrued", desc: "Days earned so far" },
      { name: "Used", desc: "Days already taken" },
      { name: "Remaining", desc: "Days still available" },
    ],
  },
  "validate-pto-request": {
    kind: "rule",
    summary: "Checks every request before it's allowed through.",
    conditions: [
      { when: "Requested days are more than the balance", then: "Block it and explain why" },
      { when: "Dates overlap a request already in flight", then: "Flag it for the employee to fix" },
      { when: "Everything is within policy", then: "Let the request continue" },
    ],
  },
  "get-allowed-pto-types": {
    kind: "rule",
    summary: "Decides which leave types a person is allowed to pick.",
    conditions: [
      { when: "The employee's location has a policy", then: "Show only the leave types it allows" },
      { when: "A leave type isn't offered there", then: "Hide it from the dropdown" },
    ],
  },
  "people-persons-api": {
    kind: "connection",
    summary: "Live employee details, straight from Core HR.",
    provides: ["Names and job titles", "Who each person reports to", "Work location"],
  },
  "timekeeping-api": {
    kind: "connection",
    summary: "Live punches and worked hours, straight from Timekeeping.",
    provides: ["Clock in and out times", "Worked and scheduled hours", "Attendance exceptions"],
  },
  "pto-approval-process": {
    kind: "workflow",
    summary: "What happens after someone hits submit.",
    steps: [
      { title: "Request comes in", detail: "An employee submits a time-off request." },
      { title: "Find the approver", detail: "Look up the employee's manager." },
      { title: "Manager reviews", detail: "Manager approves or denies, with a comment." },
      { title: "Update the request", detail: "Set the status and let the employee know." },
    ],
  },
  "pto-notify-manager": {
    kind: "workflow",
    summary: "Lets the manager know a request is waiting.",
    steps: [
      { title: "Request comes in", detail: "A new request is submitted." },
      { title: "Build the alert", detail: "Pull together the employee, dates, and type." },
      { title: "Notify the manager", detail: "Send it to the manager's inbox." },
    ],
  },
};

// Falls back to a sensible per-type shape when a block has no hand-written
// logic, so every entry shows something meaningful in the detail drawer.
export function assetLogic(asset: RegistryAsset): LogicSpec {
  const explicit = ASSET_LOGIC[asset.id];
  if (explicit) return explicit;
  const summary = plainBlurb(asset);
  switch (asset.type) {
    case "Workflow":
      return {
        kind: "workflow",
        summary,
        steps: [
          { title: "Starts", detail: "Runs when the step before it finishes." },
          { title: "Does its work", detail: asset.description },
          { title: "Hands off", detail: "Passes the result to the next step." },
        ],
      };
    case "Rule":
      return { kind: "rule", summary, conditions: [{ when: "The rule runs", then: asset.description }] };
    case "AI Agent":
      return { kind: "agent", summary, capabilities: [asset.description] };
    case "Data Model":
      return { kind: "data", summary, fields: [{ name: "Record", desc: asset.description }] };
    case "API":
    case "MCP Server":
      return { kind: "connection", summary, provides: [asset.description] };
    case "Trigger":
    case "Action":
      return {
        kind: "event",
        summary,
        triggersWhen: asset.description,
        then: ["Kicks off the steps wired to it."],
      };
    default:
      return { kind: "rule", summary, conditions: [{ when: "Used", then: asset.description }] };
  }
}

// ---------------------------------------------------------------------------
// Redesign · Result preview ("what you'll see on the page")
// A small, concrete picture of what each block produces once it's on the page,
// so users can preview the outcome — not just the description — before adding.
// ---------------------------------------------------------------------------

export type ResultPreviewSpec =
  | {
      kind: "form";
      caption: string;
      title: string;
      fields: { label: string; value: string; control: "text" | "select" | "date" }[];
      submit?: string;
    }
  | {
      kind: "stat";
      caption: string;
      title: string;
      stats: { label: string; value: string; hint?: string }[];
    }
  | { kind: "alert"; caption: string; tone: "error" | "success" | "info"; title: string; body: string }
  | {
      kind: "timeline";
      caption: string;
      title: string;
      steps: { label: string; state: "done" | "current" | "todo" }[];
    }
  | {
      kind: "identity";
      caption: string;
      title: string;
      people: { name: string; role: string; meta: string }[];
    }
  | { kind: "notice"; caption: string; channel: string; title: string; body: string };

export const ASSET_RESULT: Record<string, ResultPreviewSpec> = {
  "pto-request": {
    kind: "form",
    caption: "Employees fill out and submit this form on the page.",
    title: "Request time off",
    fields: [
      { label: "Leave type", value: "Vacation", control: "select" },
      { label: "Dates", value: "Jun 20 – Jun 22, 2026", control: "date" },
      { label: "Days", value: "3", control: "text" },
    ],
    submit: "Submit request",
  },
  "pto-balance": {
    kind: "stat",
    caption: "A balance summary your team sees before requesting.",
    title: "Your time-off balance",
    stats: [
      { label: "Accrued", value: "18", hint: "days" },
      { label: "Used", value: "6", hint: "days" },
      { label: "Remaining", value: "12", hint: "days" },
    ],
  },
  "validate-pto-request": {
    kind: "alert",
    caption: "Requests over balance are blocked with a clear message.",
    tone: "error",
    title: "Over your balance",
    body: "You requested 12 days but only have 8 remaining. Adjust the dates to continue.",
  },
  "get-allowed-pto-types": {
    kind: "form",
    caption: "Only the leave types this person can take appear.",
    title: "Leave type",
    fields: [
      { label: "Available to you", value: "Vacation · Sick · Personal", control: "select" },
    ],
  },
  "people-persons-api": {
    kind: "identity",
    caption: "Names, managers, and locations load in automatically.",
    title: "From your directory",
    people: [
      { name: "Alex Rivera", role: "Software Engineer", meta: "Austin, TX" },
      { name: "Priya Shah", role: "Engineering Manager", meta: "Manager" },
    ],
  },
  "timekeeping-api": {
    kind: "stat",
    caption: "Live worked hours appear alongside the request.",
    title: "This week",
    stats: [
      { label: "Worked", value: "38.5", hint: "hrs" },
      { label: "Scheduled", value: "40", hint: "hrs" },
      { label: "Exceptions", value: "1", hint: "flag" },
    ],
  },
  "pto-approval-process": {
    kind: "timeline",
    caption: "Each request moves through this status on the page.",
    title: "Request status",
    steps: [
      { label: "Submitted", state: "done" },
      { label: "Manager review", state: "current" },
      { label: "Decision", state: "todo" },
    ],
  },
  "pto-notify-manager": {
    kind: "notice",
    caption: "The manager gets a notification like this.",
    channel: "Manager inbox",
    title: "New time-off request",
    body: "Alex Rivera requested 3 days (Jun 20 – 22). Review when you have a moment.",
  },
};

// Falls back to a representative preview by type so every block shows a concrete
// "what you'll see" picture, even without a hand-written one.
export function assetResult(asset: RegistryAsset): ResultPreviewSpec {
  const explicit = ASSET_RESULT[asset.id];
  if (explicit) return explicit;
  const name = plainName(asset);
  switch (asset.type) {
    case "Data Model":
      return {
        kind: "stat",
        caption: "Shows up as records and summaries on your page.",
        title: name,
        stats: [
          { label: "Records", value: "128" },
          { label: "Updated", value: "Today" },
        ],
      };
    case "Rule":
      return {
        kind: "alert",
        caption: "Guides people with an inline message when the rule applies.",
        tone: "info",
        title: name,
        body: plainBlurb(asset),
      };
    case "API":
    case "MCP Server":
      return {
        kind: "identity",
        caption: "Brings live data from the connected system onto the page.",
        title: `From ${assetSource(asset).product}`,
        people: [{ name: "Live record", role: plainBlurb(asset), meta: "Synced" }],
      };
    case "Workflow":
      return {
        kind: "timeline",
        caption: "Runs these steps automatically once it's on the page.",
        title: name,
        steps: [
          { label: "Start", state: "done" },
          { label: "Run", state: "current" },
          { label: "Done", state: "todo" },
        ],
      };
    case "AI Agent":
      return {
        kind: "notice",
        caption: "Adds an assistant that responds in context.",
        channel: "Assistant",
        title: name,
        body: plainBlurb(asset),
      };
    default:
      return {
        kind: "notice",
        caption: "Reacts to activity on the page.",
        channel: "Event",
        title: name,
        body: plainBlurb(asset),
      };
  }
}

// ---------------------------------------------------------------------------
// Redesign · Purpose grouping
// Groups blocks by the job they do (plain language) so the library reads as a
// few scannable sections instead of one long, flat list.
// ---------------------------------------------------------------------------

export type BlockPurpose = "data" | "rules" | "connect" | "automate" | "ai";

export const PURPOSE_META: Record<
  BlockPurpose,
  { title: string; subtitle: string }
> = {
  data: { title: "Store information", subtitle: "Data your page keeps and shows" },
  rules: { title: "Apply your rules", subtitle: "Policies enforced automatically" },
  connect: { title: "Connect to UKG", subtitle: "Live data from systems you use" },
  automate: { title: "Automate the steps", subtitle: "What happens after submit" },
  ai: { title: "Add AI assistance", subtitle: "Assistants that help in context" },
};

export const PURPOSE_ORDER: BlockPurpose[] = ["data", "rules", "connect", "automate", "ai"];

export function assetPurpose(asset: RegistryAsset): BlockPurpose {
  switch (asset.type) {
    case "Data Model":
      return "data";
    case "Rule":
      return "rules";
    case "API":
    case "MCP Server":
      return "connect";
    case "AI Agent":
      return "ai";
    case "Workflow":
    case "Trigger":
    case "Action":
    default:
      return "automate";
  }
}

// Short explainer that disambiguates the two most-confused block types.
export const AGENT_VS_WORKFLOW: {
  workflow: { title: string; body: string };
  agent: { title: string; body: string };
} = {
  workflow: {
    title: "Automation",
    body: "Runs the same fixed steps in order, every time. Best for predictable processes — like routing an approval.",
  },
  agent: {
    title: "AI assistant",
    body: "Uses AI to decide what to do based on the situation. Best for open-ended help — like answering questions or drafting updates.",
  },
};

// Conflict detection: clashes between selected blocks, each with a plain
// explanation and a one-click resolution. Three categories cover the mistakes
// people actually make when composing a page:
//   - duplicate: two blocks doing the same job / bringing in the same data
//   - fighting:  two blocks competing to drive the same outcome
//   - audience:  a block built for a different audience than the rest of the page
export type ConflictCategory = "duplicate" | "fighting" | "audience";

export type ConflictRule = {
  ids: string[];
  category: ConflictCategory;
  title: string;
  explanation: string;
  resolution: string;
  keepId: string;
  removeId: string;
};

// Explicit pairwise rules for duplicates and fights. Audience clashes are
// derived from the whole selection (see detectConflicts) so they scale to any
// combination of blocks rather than needing a hand-written pair for each.
export const CONFLICT_RULES: ConflictRule[] = [
  {
    ids: ["people-persons-api", "pfds-person"],
    category: "duplicate",
    title: "Two sources for employee details",
    explanation:
      "Both bring in employee information from different systems, so names and fields can disagree on the page.",
    resolution: "Keep the live Employee directory and drop the PFDS copy.",
    keepId: "people-persons-api",
    removeId: "pfds-person",
  },
  {
    ids: ["timekeeping-api", "timecard-data-model"],
    category: "duplicate",
    title: "Two sources for worked hours",
    explanation:
      "Timekeeping (live) and the Timecard model both report hours worked, so the page can show two different numbers for the same person.",
    resolution: "Keep the live Timekeeping connection and drop the static Timecard model.",
    keepId: "timekeeping-api",
    removeId: "timecard-data-model",
  },
  {
    ids: ["pto-approval-process", "scheduling-optimization-agent"],
    category: "fighting",
    title: "Two things deciding what happens next",
    explanation:
      "An automation and an AI assistant would both try to drive the request after submit, which can lead to double actions.",
    resolution: "Keep Approval routing (automation) and remove the AI assistant.",
    keepId: "pto-approval-process",
    removeId: "scheduling-optimization-agent",
  },
  {
    ids: ["pto-notify-manager", "notification-trigger"],
    category: "fighting",
    title: "Two things sending the same alert",
    explanation:
      "Manager alerts and the platform Notification trigger would both fire when a request comes in, so managers get notified twice.",
    resolution: "Keep Manager alerts and remove the duplicate platform notification.",
    keepId: "pto-notify-manager",
    removeId: "notification-trigger",
  },
];

// The broad audience each product area serves. Mixing audiences on one page is
// the most common "this doesn't belong here" mistake, so we flag outliers.
// Platform blocks are cross-cutting and intentionally omitted (never a mismatch).
const AUDIENCE_GROUP: Record<string, string> = {
  "Core HR": "employees, managers & HR",
  "Time & Attendance": "employees, managers & HR",
  Scheduling: "employees, managers & HR",
  Compensation: "compensation admins",
  Payroll: "payroll admins",
  Benefits: "benefits admins",
  "Workforce Management": "workforce planners",
  "Talent Management": "talent teams",
  "Learning & Development": "learning admins",
};

// Flags any selected block whose audience differs from the page's dominant
// audience. Stays quiet until there's a clear majority plus at least one
// outlier, so a small or mixed selection doesn't nag the user.
function detectAudienceConflicts(
  selectedIds: string[],
  explicit: ConflictRule[]
): ConflictRule[] {
  const alreadyFlagged = new Set(explicit.map((r) => r.removeId));
  const grouped = REGISTRY_ASSETS.filter((a) => selectedIds.includes(a.id))
    .map((a) => ({ asset: a, group: AUDIENCE_GROUP[a.domain] }))
    .filter((x): x is { asset: RegistryAsset; group: string } => Boolean(x.group));

  if (grouped.length < 3) return [];

  const counts: Record<string, number> = {};
  for (const g of grouped) counts[g.group] = (counts[g.group] ?? 0) + 1;

  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const [dominantGroup, dominantCount] = ranked[0];
  const runnerUpCount = ranked[1]?.[1] ?? 0;

  // Require a CLEAR majority: the dominant audience must own more than half
  // the page AND beat the runner-up outright. This keeps ties (2/2/2) and
  // weak pluralities (2/1/1) quiet, and there must be ≥1 outlier to flag.
  if (
    dominantCount <= grouped.length / 2 ||
    dominantCount === runnerUpCount ||
    dominantCount === grouped.length
  ) {
    return [];
  }

  return grouped
    .filter((g) => g.group !== dominantGroup && !alreadyFlagged.has(g.asset.id))
    .map((g) => ({
      ids: [g.asset.id],
      category: "audience" as const,
      title: `${plainName(g.asset)} is built for a different audience`,
      explanation: `Most of this page is for ${dominantGroup}, but ${plainName(
        g.asset
      )} is meant for ${g.group}. Mixing audiences on one page makes it unclear who it's for.`,
      resolution: `Remove it unless this page is also for ${g.group}.`,
      keepId: "",
      removeId: g.asset.id,
    }));
}

export function detectConflicts(selectedIds: string[]): ConflictRule[] {
  const explicit = CONFLICT_RULES.filter((r) =>
    r.ids.every((id) => selectedIds.includes(id))
  );
  return [...explicit, ...detectAudienceConflicts(selectedIds, explicit)];
}

// Short, plain one-liner the intent-first entry opens with.
export const DEFAULT_GOAL =
  "A time-off request page for employees, managers, and HR.";

export const GOAL_EXAMPLES = [
  "A time-off request page for employees, managers, and HR.",
  "A manager dashboard to approve or deny pending requests.",
  "An onboarding checklist for new hires.",
];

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
