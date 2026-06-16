// ---------------------------------------------------------------------------
// Reach & Learning layer (Phase 4) · Learning content
// First-run onboarding + a plain-language glossary that demystifies the jargon
// (trigger, rule, agent, MCP, …). The glossary is the single source of truth for
// the "what's this?" tooltips (InfoTip) so a term is only ever explained once.
// ---------------------------------------------------------------------------

export type GlossaryTerm = {
  id: string; // stable key used by InfoTip, e.g. "trigger"
  term: string; // display name, e.g. "Trigger"
  short: string; // one-line plain definition (shown in tooltips)
  long: string; // fuller explanation (shown in the glossary dialog)
  example?: string; // a concrete, relatable example
  aka?: string; // technical name people may hear elsewhere
};

export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "page",
    term: "Page",
    short: "A screen your team can open and use — like the PTO request form.",
    long: "A page is something people actually use: a form, a dashboard, a knowledge base. You build it here, a reviewer checks it, and the platform publishes it so the right people can open it.",
    example: "“PTO Request Form” is a page employees open to ask for time off.",
  },
  {
    id: "trigger",
    term: "Trigger",
    short: "The thing that makes something happen — like pressing Submit.",
    long: "A trigger is the moment that kicks off an action. When someone submits a form or a certain date arrives, that's the trigger. You decide what the trigger is; the platform does the rest.",
    example: "When an employee presses Submit, that triggers a new PTO request in UKG Pro.",
    aka: "Event",
  },
  {
    id: "rule",
    term: "Rule",
    short: "An “if this, then that” instruction the page follows automatically.",
    long: "A rule tells the page how to behave in a given situation, without anyone doing it by hand. Rules keep things consistent and save people from repetitive steps.",
    example: "If a request is more than 10 days, the rule routes it to HR as well as the manager.",
    aka: "Condition / logic",
  },
  {
    id: "agent",
    term: "Agent",
    short: "An AI helper (like Bryte) that can act on your behalf.",
    long: "An agent is an AI assistant that can answer questions and take simple actions for people — like helping fill in a form or surfacing the right page. You stay in control of what an agent is allowed to do.",
    example: "Bryte can answer “how do I request PTO?” and pre-fill the request form for an employee.",
    aka: "AI assistant",
  },
  {
    id: "bryte",
    term: "Bryte",
    short: "UKG's built-in AI assistant that helps employees and managers.",
    long: "Bryte is UKG's AI assistant. When you give it access to a page, it can help people use that page — answering questions about it or pre-filling it — within the limits you set.",
    example: "Give Bryte access to the PTO form so employees can ask it to start a request for them.",
  },
  {
    id: "mcp",
    term: "MCP connection",
    short: "A secure pipe that lets your page talk to another system.",
    long: "An MCP connection is how a page safely reaches data in another system — like reading time-off balances or creating a request in UKG Pro. Think of it as a labeled, permissioned pipe between systems, so a page only sees what it's allowed to.",
    example: "The PTO form uses an MCP connection to create the request inside UKG Pro.",
    aka: "Model Context Protocol",
  },
  {
    id: "version",
    term: "Version",
    short: "A saved snapshot of a page you can return to anytime.",
    long: "Every time a page is published, the platform keeps that exact snapshot as a version. If a change causes trouble, you restore an earlier version in one click — the live page is never lost.",
    example: "“Version 3” is the wording fix that's live now; Version 2 is still kept in case you need it.",
  },
  {
    id: "reviewer",
    term: "Reviewer",
    short: "A person who checks a page before it goes live.",
    long: "A reviewer is whoever signs off on a change. They see what the page does, what changed, and an agent summary, then approve it or ask for changes. Nothing reaches real users until a reviewer approves.",
    example: "A manager reviews the PTO form change before it's published to the whole company.",
  },
  {
    id: "publish",
    term: "Publish",
    short: "Make a page live for the people who use it — no commands needed.",
    long: "Publishing is the platform rolling your approved page out to its audience. You don't push code or run anything; once a reviewer approves, the platform builds and releases it for you.",
    example: "After approval, the platform publishes the page and everyone gets the new version.",
    aka: "Deploy / ship",
  },
  {
    id: "writeback",
    term: "Write-back",
    short: "When a page saves data into a system of record like UKG Pro.",
    long: "A write-back means the page doesn't just show information — it creates or changes a record in another system. The page always tells you when it writes back and where, so there are no surprises.",
    example: "Submitting the form writes a new PTO request back into UKG Pro.",
  },
];

export function glossaryById(id: string): GlossaryTerm | undefined {
  return GLOSSARY.find((t) => t.id === id);
}

// First-run onboarding: what this is, the value, and the page lifecycle. Kept to
// a few friendly steps people can skip.
export type OnboardingStep = {
  title: string;
  body: string;
  bullets?: string[];
};

export const ONBOARDING: { eyebrow: string; steps: OnboardingStep[] } = {
  eyebrow: "Welcome to the Design Builder",
  steps: [
    {
      title: "Build the tools your team needs — no code",
      body: "This is where you create pages: forms, dashboards, and knowledge bases your team can actually use. You describe what you want, and the platform helps you build it.",
      bullets: [
        "Start from a goal, not a blank file",
        "Plain language the whole way — jargon is always explained",
        "Your work autosaves as you go",
      ],
    },
    {
      title: "Every page follows the same safe path",
      body: "Pages move through three simple stages. You're never one wrong click away from breaking what's live.",
      bullets: [
        "Draft — you're editing; nobody else sees it yet",
        "In review — a person checks it before it goes live",
        "Published — live for the people who use it",
      ],
    },
    {
      title: "Editing is always safe, and reach is visible",
      body: "Changing a live page starts a new version — the current one keeps running until your update is reviewed. Once live, you can see who's using it, share it, and roll back anytime.",
      bullets: [
        "Restore any earlier version in one click",
        "See usage, health, and adoption per page",
        "Share a page and control who (and which agents) can reach it",
      ],
    },
  ],
};
