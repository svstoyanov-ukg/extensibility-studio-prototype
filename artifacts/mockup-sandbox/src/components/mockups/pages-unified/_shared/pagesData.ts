// ---------------------------------------------------------------------------
// Redesign · Lifecycle layer (Phase 3)
// A page's life after it exists: status (Draft → In review → Published), a safe
// edit → new version → review → publish loop, version history with restore, and
// a real review workflow (reviewer assignment, comments, agent summary).
// Plain-language throughout; raw git is an optional "Advanced" path.
// ---------------------------------------------------------------------------

export type PageStatus = "Draft" | "In review" | "Published";

export type PageVisibility = "Public" | "Internal";

export type VersionState = "Published" | "In review" | "Draft" | "Archived";

export type PageVersion = {
  id: string;
  label: string; // human label e.g. "Version 4"
  state: VersionState;
  date: string;
  author: string;
  summary: string; // plain-language "what changed"
  isCurrent: boolean; // the version live / in flight right now
};

export type ReviewerRole = "Manager" | "HR Partner" | "Admin" | "Compliance";

export type Reviewer = {
  id: string;
  name: string;
  role: ReviewerRole;
  initials: string;
};

export type ReviewComment = {
  id: string;
  author: string;
  initials: string;
  role: "Reviewer" | "Owner";
  text: string;
  time: string;
  // Which part of the page the comment is anchored to (plain-language).
  anchor?: string;
  resolved: boolean;
};

// The agent-generated review brief: goal, what changed, and how to proceed.
export type AgentReviewSummary = {
  goal: string;
  changes: string[];
  recommendation: string;
};

// ---------------------------------------------------------------------------
// Reach & Learning layer (Phase 4)
// What happens to a page once it's live: who reaches it (insights/health),
// how it's distributed (share + access, incl. the Bryte agent), and what a
// submission actually does (write-back destination + where results land).
// All plain-language; raw analytics jargon stays out.
// ---------------------------------------------------------------------------

export type InsightTrend = "up" | "down" | "flat";

// A single plain-language usage number with friendly context.
export type InsightMetric = {
  label: string; // "Opened"
  value: string; // "1,284"
  sub: string; // "people viewed this page"
  delta?: string; // "+12% vs last month"
  trend?: InsightTrend;
};

export type IssueSeverity = "info" | "warn" | "error";

// A health issue stated the way a non-engineer would read it.
export type PageIssue = {
  id: string;
  label: string; // "3 submissions didn't reach UKG Pro"
  detail: string; // plain explanation + what to do
  severity: IssueSeverity;
  when: string;
};

export type PageInsights = {
  metrics: InsightMetric[]; // views, submissions, completion
  adoptionPct: number; // 0–100 reach across the eligible audience
  adoptionLabel: string; // "of 240 eligible employees have used it"
  issues: PageIssue[]; // errors/fails — empty means healthy
};

export type AccessKind = "person" | "group" | "agent";

export type AccessLevel =
  | "Can view"
  | "Can submit"
  | "Can manage"
  | "Automated access";

// Who (or what) can reach a page. Agents like Bryte appear alongside people.
export type AccessEntry = {
  id: string;
  name: string;
  detail: string; // role / description, plain language
  kind: AccessKind;
  initials: string;
  access: AccessLevel;
};

export type SubmitFlowStep = {
  title: string; // "Creates a PTO request in UKG Pro"
  detail: string; // plain explanation
};

// "What happens on submit" — the destination + write-back + where results land.
export type SubmitFlow = {
  actionLabel: string; // the button people press, e.g. "Submit request"
  destination: string; // "UKG Pro · Time-off requests"
  writeBack: boolean; // does it write data back into a system of record?
  writeBackLabel: string; // plain: what gets written, and that it's reversible/safe
  steps: SubmitFlowStep[]; // ordered, plain "what happens" steps
  resultsLocation: string; // where the person can see the outcome
};

export type PageRecord = {
  id: string;
  name: string;
  route: string;
  status: PageStatus;
  visibility: PageVisibility;
  owner: string;
  ownerInitials: string;
  updated: string;
  // Lifecycle
  versions: PageVersion[];
  // Review workflow (present when status is "In review")
  reviewerId: string | null;
  comments: ReviewComment[];
  agentSummary: AgentReviewSummary;
  // Reach & Learning (Phase 4)
  // insights only exist once a page has been live (Published pages).
  insights?: PageInsights;
  access?: AccessEntry[];
  submitFlow?: SubmitFlow;
};

export const REVIEWERS: Reviewer[] = [
  { id: "rv-anh", name: "Anh Nguyen", role: "Manager", initials: "AN" },
  { id: "rv-maya", name: "Maya Patel", role: "HR Partner", initials: "MP" },
  { id: "rv-jordan", name: "Jordan Carter", role: "Admin", initials: "JC" },
  { id: "rv-lee", name: "Sam Lee", role: "Compliance", initials: "SL" },
];

export function reviewerById(id: string | null): Reviewer | null {
  if (!id) return null;
  return REVIEWERS.find((r) => r.id === id) ?? null;
}

// The lifecycle stages, in order. Used by the stepper and the safe-edit loop.
export const LIFECYCLE: { status: PageStatus; blurb: string }[] = [
  { status: "Draft", blurb: "You're editing. Nobody else sees changes yet." },
  { status: "In review", blurb: "A reviewer checks it before it goes live." },
  { status: "Published", blurb: "Live for the people who use this page." },
];

export function statusIndex(status: PageStatus): number {
  return LIFECYCLE.findIndex((l) => l.status === status);
}

// Plain-language publish model copy. The default story is "the platform
// publishes for you"; raw git is tucked into an Advanced disclosure.
export const PUBLISH_MODEL = {
  headline: "The platform publishes this page for you",
  points: [
    {
      title: "You don't push anything",
      body: "When a review is approved, the platform builds the page and rolls it out to everyone — no commands, no commits.",
    },
    {
      title: "Every change goes through review",
      body: "Edits become a new version that a reviewer signs off on first, so production updates stay consistent across the team.",
    },
    {
      title: "Roll back anytime",
      body: "Each published version is kept. If something looks off, restore a previous version in one click.",
    },
  ],
  advanced: {
    title: "Advanced: connect a repository",
    body: "Prefer to manage source yourself? Connect a Git repository and the platform will publish from your branch instead. Most teams never need this.",
    repoUrl: "https://git.ukg.dev/ext-studio/global-pto-request.git",
    branch: "main",
  },
} as const;

const DEFAULT_SUMMARY: AgentReviewSummary = {
  goal: "Let employees see live team PTO balances so managers can plan coverage before approving time off.",
  changes: [
    "Added a team balance table sourced from the Time-off balances data.",
    "Connected the live Timekeeping feed so worked vs. scheduled hours show alongside balances.",
    "Restricted the page to managers and HR (Internal visibility).",
  ],
  recommendation:
    "Looks safe to publish. The only live connection is read-only Timekeeping data. Suggested next step: confirm the visibility is Internal, then approve.",
};

// "What happens on submit" for the PTO request form. Used both by the live page
// detail and by the builder preview so makers see the destination as they design.
export const DEFAULT_SUBMIT_FLOW: SubmitFlow = {
  actionLabel: "Submit request",
  destination: "UKG Pro · Time-off requests",
  writeBack: true,
  writeBackLabel:
    "Creates a real PTO request in UKG Pro under the employee's record. Nothing is approved yet — it just starts the request.",
  steps: [
    {
      title: "Creates a PTO request in UKG Pro",
      detail:
        "The dates and hours become a time-off request on the employee's UKG Pro record — the same place HR already looks.",
    },
    {
      title: "Routes to the employee's manager for approval",
      detail:
        "The manager gets a notification and can approve or decline. The page itself never approves anything.",
    },
    {
      title: "Sends a confirmation to the employee",
      detail:
        "The person who submitted sees an on-screen confirmation and gets an email with the request details.",
    },
  ],
  resultsLocation:
    "Employees track status under \"My time off\" in UKG Pro; managers see it in their approvals queue.",
};

const HEALTHY_PTO_INSIGHTS: PageInsights = {
  metrics: [
    { label: "Opened", value: "1,284", sub: "people viewed this page", delta: "+12% vs last month", trend: "up" },
    { label: "Submitted", value: "318", sub: "requests started here", delta: "+8% vs last month", trend: "up" },
    { label: "Completed", value: "94%", sub: "of starts finished the form", delta: "+3 pts", trend: "up" },
  ],
  adoptionPct: 72,
  adoptionLabel: "of 240 eligible employees have used it at least once",
  issues: [
    {
      id: "p1-i1",
      label: "3 submissions didn't reach UKG Pro",
      detail:
        "UKG Pro was briefly unavailable on Jun 14. The 3 affected requests were retried automatically and went through — no action needed.",
      severity: "warn",
      when: "Jun 14, 2026",
    },
  ],
};

const APPROVALS_INSIGHTS: PageInsights = {
  metrics: [
    { label: "Opened", value: "642", sub: "manager visits", delta: "+5% vs last month", trend: "up" },
    { label: "Actioned", value: "287", sub: "requests approved or declined", delta: "flat", trend: "flat" },
    { label: "Median time", value: "4h", sub: "from request to decision", delta: "−1h faster", trend: "up" },
  ],
  adoptionPct: 88,
  adoptionLabel: "of 32 managers have used it this quarter",
  issues: [],
};

const ONBOARDING_INSIGHTS: PageInsights = {
  metrics: [
    { label: "Opened", value: "2,910", sub: "new-hire visits", delta: "+20% vs last month", trend: "up" },
    { label: "Completed", value: "81%", sub: "finished all onboarding steps", delta: "−4 pts", trend: "down" },
    { label: "Avg. time", value: "11m", sub: "to complete", delta: "flat", trend: "flat" },
  ],
  adoptionPct: 96,
  adoptionLabel: "of 120 new hires reached it in their first week",
  issues: [
    {
      id: "p5-i1",
      label: "Completion dipped 4 points this month",
      detail:
        "More people are stopping at the benefits-enrollment step. Worth a look — the new step may need clearer instructions.",
      severity: "info",
      when: "This month",
    },
  ],
};

const PTO_ACCESS: AccessEntry[] = [
  { id: "a1", name: "All employees", detail: "Everyone in the company", kind: "group", initials: "AE", access: "Can submit" },
  { id: "a2", name: "People team", detail: "HR partners & admins", kind: "group", initials: "PT", access: "Can manage" },
  { id: "a3", name: "Bryte", detail: "UKG's AI assistant — answers \"how do I request PTO?\" and can pre-fill this form for employees", kind: "agent", initials: "BR", access: "Automated access" },
];

const APPROVALS_ACCESS: AccessEntry[] = [
  { id: "a4", name: "People managers", detail: "Anyone with direct reports", kind: "group", initials: "PM", access: "Can submit" },
  { id: "a5", name: "People team", detail: "HR partners & admins", kind: "group", initials: "PT", access: "Can manage" },
  { id: "a6", name: "Bryte", detail: "UKG's AI assistant — can surface pending approvals to managers", kind: "agent", initials: "BR", access: "Automated access" },
];

const ONBOARDING_ACCESS: AccessEntry[] = [
  { id: "a7", name: "Anyone with the link", detail: "Public page — no sign-in required", kind: "group", initials: "WL", access: "Can view" },
  { id: "a8", name: "People team", detail: "HR partners & admins", kind: "group", initials: "PT", access: "Can manage" },
];

export const SEED_PAGES: PageRecord[] = [
  {
    id: "p1",
    name: "PTO Request Form",
    route: "/pto/request",
    status: "Published",
    visibility: "Internal",
    owner: "Anh Nguyen",
    ownerInitials: "AN",
    updated: "2h ago",
    reviewerId: null,
    comments: [],
    agentSummary: DEFAULT_SUMMARY,
    insights: HEALTHY_PTO_INSIGHTS,
    access: PTO_ACCESS,
    submitFlow: DEFAULT_SUBMIT_FLOW,
    versions: [
      { id: "p1-v3", label: "Version 3", state: "Published", date: "Jun 16, 2026", author: "Anh Nguyen", summary: "Reworded the balance warning to plain language.", isCurrent: true },
      { id: "p1-v2", label: "Version 2", state: "Archived", date: "Jun 02, 2026", author: "Anh Nguyen", summary: "Added the half-day option to the leave picker.", isCurrent: false },
      { id: "p1-v1", label: "Version 1", state: "Archived", date: "May 20, 2026", author: "Maya Patel", summary: "First published version of the request form.", isCurrent: false },
    ],
  },
  {
    id: "p2",
    name: "Manager Approvals",
    route: "/pto/approvals",
    status: "Published",
    visibility: "Internal",
    owner: "Anh Nguyen",
    ownerInitials: "AN",
    updated: "Yesterday",
    reviewerId: null,
    comments: [],
    agentSummary: DEFAULT_SUMMARY,
    insights: APPROVALS_INSIGHTS,
    access: APPROVALS_ACCESS,
    versions: [
      { id: "p2-v2", label: "Version 2", state: "Published", date: "Jun 15, 2026", author: "Anh Nguyen", summary: "Grouped pending requests by team.", isCurrent: true },
      { id: "p2-v1", label: "Version 1", state: "Archived", date: "May 28, 2026", author: "Anh Nguyen", summary: "First published version.", isCurrent: false },
    ],
  },
  {
    id: "p3",
    name: "Team Balance Dashboard",
    route: "/pto/balances",
    status: "In review",
    visibility: "Internal",
    owner: "Maya Patel",
    ownerInitials: "MP",
    updated: "3 days ago",
    reviewerId: "rv-anh",
    agentSummary: DEFAULT_SUMMARY,
    comments: [
      {
        id: "c1",
        author: "Anh Nguyen",
        initials: "AN",
        role: "Reviewer",
        text: "The balance column header still says 'Accrued (raw)'. Can we use plain wording before this goes live?",
        anchor: "Balance table",
        time: "2 days ago",
        resolved: false,
      },
      {
        id: "c2",
        author: "Maya Patel",
        initials: "MP",
        role: "Owner",
        text: "Good catch — renamed it to 'Days available'. Pushed as the current draft version.",
        anchor: "Balance table",
        time: "1 day ago",
        resolved: true,
      },
    ],
    versions: [
      { id: "p3-v4", label: "Version 4", state: "In review", date: "Jun 13, 2026", author: "Maya Patel", summary: "Renamed balance columns to plain language; added live Timekeeping feed.", isCurrent: true },
      { id: "p3-v3", label: "Version 3", state: "Published", date: "Jun 01, 2026", author: "Maya Patel", summary: "Last version live in production.", isCurrent: false },
      { id: "p3-v2", label: "Version 2", state: "Archived", date: "May 18, 2026", author: "Jordan Carter", summary: "Added per-team filter.", isCurrent: false },
      { id: "p3-v1", label: "Version 1", state: "Archived", date: "May 04, 2026", author: "Jordan Carter", summary: "First draft of the dashboard.", isCurrent: false },
    ],
  },
  {
    id: "p4",
    name: "Compliance Summary",
    route: "/pto/compliance",
    status: "Draft",
    visibility: "Internal",
    owner: "Maya Patel",
    ownerInitials: "MP",
    updated: "5 days ago",
    reviewerId: null,
    comments: [],
    agentSummary: DEFAULT_SUMMARY,
    versions: [
      { id: "p4-v1", label: "Version 1", state: "Draft", date: "Jun 11, 2026", author: "Maya Patel", summary: "Work in progress — not yet sent for review.", isCurrent: true },
    ],
  },
  {
    id: "p5",
    name: "Employee Onboarding",
    route: "/onboarding",
    status: "Published",
    visibility: "Public",
    owner: "Jordan Carter",
    ownerInitials: "JC",
    updated: "1 week ago",
    reviewerId: null,
    comments: [],
    agentSummary: DEFAULT_SUMMARY,
    insights: ONBOARDING_INSIGHTS,
    access: ONBOARDING_ACCESS,
    versions: [
      { id: "p5-v2", label: "Version 2", state: "Published", date: "Jun 09, 2026", author: "Jordan Carter", summary: "Added the benefits-enrollment step.", isCurrent: true },
      { id: "p5-v1", label: "Version 1", state: "Archived", date: "May 15, 2026", author: "Jordan Carter", summary: "First published version.", isCurrent: false },
    ],
  },
  {
    id: "p6",
    name: "Policy Knowledge Base",
    route: "/policies",
    status: "Draft",
    visibility: "Public",
    owner: "Jordan Carter",
    ownerInitials: "JC",
    updated: "2 weeks ago",
    reviewerId: null,
    comments: [],
    agentSummary: DEFAULT_SUMMARY,
    versions: [
      { id: "p6-v1", label: "Version 1", state: "Draft", date: "Jun 03, 2026", author: "Jordan Carter", summary: "Early draft — collecting policy articles.", isCurrent: true },
    ],
  },
];
