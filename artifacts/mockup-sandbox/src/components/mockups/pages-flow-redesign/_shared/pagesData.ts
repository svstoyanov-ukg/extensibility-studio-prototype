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
