import { createContext, useContext, useState, useRef, ReactNode } from "react";
import {
  MOCK_DATA,
  REGISTRY_ASSETS,
  RegistryAsset,
  LabelConfig,
  DEFAULT_GOAL,
  needsConnection,
  DEFAULT_DISCONNECTED_IDS,
  detectConflicts,
  ConflictRule,
} from "./mockData";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

// How the user chose to start the page: describe it in plain language (default),
// pick from recommended building blocks, or build it from scratch themselves.
export type BuildMode = "describe" | "blocks" | "scratch";

function seedMessages(prompt: string): ChatMessage[] {
  return [
    {
      id: "m-intro",
      role: "assistant",
      content:
        "I'll build your Global PTO Request app from the assets you selected. Here's the brief I'm working from:",
    },
    { id: "m-prompt", role: "user", content: prompt },
    {
      id: "m-build",
      role: "assistant",
      content:
        "Done — I generated an Employee, Manager, and Admin experience wired to your PTO data model, balance function, and approval workflow.\n\nThe live preview is on the right. Click any label in the preview to edit its text, font, size, and color. Switch to the Assets tab to inspect the generated HTML, CSS, and JS that will be used in the build.",
    },
  ];
}

function mockReply(text: string): string {
  const t = text.toLowerCase();
  if (/(color|colour|theme|brand|teal|blue|yellow|volt|turquoise)/.test(t)) {
    return "Updated the theme direction. You can fine-tune any element's color directly — click it in the preview and use the color picker in the floating editor.";
  }
  if (/(label|text|wording|copy|title|button|rename)/.test(t)) {
    return "Got it. The fastest way to change copy is to click the label in the preview — you can edit the exact text, font, and size inline.";
  }
  if (/(font|typeface|typography)/.test(t)) {
    return "I kept DM Sans as the default typeface. Click any label in the preview to switch its font per-element.";
  }
  if (/(role|manager|admin|employee|permission)/.test(t)) {
    return "All three audiences (Employee, Manager, Admin) share the same app shell with role-scoped views. The preview shows the Employee view.";
  }
  return "Noted — I've folded that into the generated app. Review the live preview on the right, and click any label to refine it directly.";
}

export type PageDeployment = {
  id: string;
  name: string;
  version: string;
  bundle: string;
  status: "Succeeded";
  timestamp: string;
  // 4-stage deployment pipeline (mirrors the Deployment sections)
  sandboxDeployed: boolean; // Stage 1 - Build & Deploy
  testsPassed: boolean; // Stage 2 - Test Center
  governanceApproved: boolean; // Stage 3 - Governance
  submitted: boolean; // Stage 4 - Submit for Review (-> production)
  reviewRequested: boolean; // sent to Notifications, awaiting release approval
  // Source-control provenance for the build artifact
  repo: string;
  branch: string;
  commit: string;
};

export const SOURCE_REPO = "ukg-eng/extensibility-studio-pages";

export type NotificationChannel = "Review" | "Deployment" | "Workflow" | "System";
export type NotificationSeverity = "Action Required" | "Info" | "Success";

export type AppNotification = {
  id: string;
  pageId?: string;
  channel: NotificationChannel;
  severity: NotificationSeverity;
  title: string;
  message: string;
  timestamp: string;
  status: "pending" | "approved" | "rejected";
};

export const PIPELINE_STEPS = [
  { id: "build", label: "Build & Deploy", section: "build-deploy" },
  { id: "test", label: "Test Center", section: "test-center" },
  { id: "governance", label: "Governance", section: "governance" },
  { id: "review", label: "Submit for Review", section: "submit-for-review" },
] as const;

export function pipelineProgress(p: PageDeployment) {
  const flags = [p.sandboxDeployed, p.testsPassed, p.governanceApproved, p.submitted];
  const done = flags.filter(Boolean).length;
  const currentIndex = flags.findIndex((f) => !f);
  return {
    flags,
    done,
    total: flags.length,
    fullyDeployed: done === flags.length,
    currentIndex,
    currentLabel: currentIndex === -1 ? "Deployed" : PIPELINE_STEPS[currentIndex].label,
  };
}

// Results of exercising the page in the interactive Test stage. Persisted here
// (not just in StageTest's local state) so the Review & publish stage can give
// honest, evidence-based messaging instead of a hard-coded "all passed".
export type TestRunState = {
  passedIds: string[]; // scenarios whose outcome matched what they should do
  failedIds: string[]; // scenarios that behaved unexpectedly
  total: number; // how many scenarios the Test stage offers
  lastRunAt: string | null;
};

export type BuilderState = {
  builderOpen: boolean;
  openBuilder: (goalSeed?: string) => void;
  closeBuilder: () => void;

  // True when the builder was opened with a goal carried in from the main
  // page's chat composer — lets the setup step auto-expand to recommended blocks.
  goalSeeded: boolean;

  currentStage: number;
  setCurrentStage: (stage: number) => void;

  // Entry path chosen on the setup stage (describe / blocks / scratch)
  buildMode: BuildMode;
  setBuildMode: (mode: BuildMode) => void;

  // Library dialog used to add/remove blocks while composing (stage 2)
  libraryOpen: boolean;
  openLibrary: () => void;
  closeLibrary: () => void;

  // Intent-first entry: a short, plain-language goal for the page
  goal: string;
  setGoal: (g: string) => void;

  // Draft / autosave state
  draftSaving: boolean;
  draftSavedAgo: string;
  saveDraft: () => void;

  // Deployment pipeline (Pages record type)
  pageDeployments: PageDeployment[];
  addPageDeployment: (name: string) => void;
  markSandboxDeployed: (id: string) => void;
  markTestsPassed: (id: string) => void;
  markGovernanceApproved: (id: string) => void;
  markSubmitted: (id: string) => void;
  submitForReview: (id: string) => void;

  // Notifications (review approvals land here)
  notifications: AppNotification[];
  approveNotification: (id: string) => void;
  rejectNotification: (id: string) => void;

  // Step 1 - Registry
  selectedAssetIds: string[];
  toggleAsset: (id: string) => void;
  clearSelectedAssets: () => void;
  selectedAssets: RegistryAsset[];

  // Comprehension - connection state (which live-system blocks are wired up)
  connectedAssetIds: string[];
  connectAsset: (id: string) => void;
  isConnected: (id: string) => boolean;

  // Comprehension - detail drawer ("what does this actually do?")
  detailAssetId: string | null;
  openDetail: (id: string) => void;
  closeDetail: () => void;

  // Comprehension - conflicts derived from the current selection
  conflicts: ConflictRule[];

  // Step 2 - Prompt
  prompt: string;
  setPrompt: (p: string) => void;

  // Step 2 - Build (conversation)
  messages: ChatMessage[];
  sendMessage: (content: string) => void;

  // Step 2 - Build (design refinement)
  colors: { primary: string; success: string; warning: string; error: string };
  setColors: (c: any) => void;
  labels: { ptoBalance: LabelConfig; ptoType: LabelConfig; submitButton: LabelConfig };
  setLabels: (l: any) => void;
  updateLabel: (key: "ptoBalance" | "ptoType" | "submitButton", patch: Partial<LabelConfig>) => void;
  spacing: string;
  setSpacing: (s: string) => void;

  // Stage 3 - Interactive testing
  testRun: TestRunState;
  recordTestRun: (scenarioId: string, expectationMet: boolean, total: number) => void;
  resetTestRun: () => void;

  reset: () => void;
};

const EMPTY_TEST_RUN: TestRunState = { passedIds: [], failedIds: [], total: 0, lastRunAt: null };

const BuilderContext = createContext<BuilderState | null>(null);

const DEFAULT_SELECTED_ASSET_IDS = [
  "pto-request",
  "pto-balance",
  "validate-pto-request",
  "get-allowed-pto-types",
  "people-persons-api",
  "timekeeping-api",
  "pto-approval-process",
  "pto-notify-manager",
];

// Seeds are intentionally placed at different pipeline stages so each
// Deployment section has a representative, actionable record. Nothing starts
// fully "Deployed" — a page only reaches that state after all 4 stages.
const SEED_PAGE_DEPLOYMENTS: PageDeployment[] = [
  {
    id: "pg-shift-swap-v1",
    name: "shift-swap-form-v1",
    version: "26.06.06.01",
    bundle: "us-docker.pkg.dev/ukg-eng/strat/es-pages/shift-swap-form-v1:7be41a2-9c33-4d21-8f02-aa12bc77de01",
    repo: SOURCE_REPO,
    branch: "main",
    commit: "7be41a2",
    status: "Succeeded",
    timestamp: "Jun 07, 08:12 AM",
    sandboxDeployed: false,
    testsPassed: false,
    governanceApproved: false,
    submitted: false,
    reviewRequested: false,
  },
  {
    id: "pg-pto-balance-v1",
    name: "pto-balance-widget-v1",
    version: "26.06.06.02",
    bundle: "us-docker.pkg.dev/ukg-eng/strat/es-pages/pto-balance-widget-v1:1cd7e93-44ab-4901-8f02-bb23cd88ef12",
    repo: SOURCE_REPO,
    branch: "main",
    commit: "1cd7e93",
    status: "Succeeded",
    timestamp: "Jun 06, 04:55 PM",
    sandboxDeployed: true,
    testsPassed: false,
    governanceApproved: false,
    submitted: false,
    reviewRequested: false,
  },
  {
    id: "pg-approvals-v1",
    name: "manager-approvals-v1",
    version: "26.06.04.01",
    bundle: "us-docker.pkg.dev/ukg-eng/strat/es-pages/manager-approvals-v1:c0d4a7b-1ee2-4f55-8a90-7d31cc02ab55",
    repo: SOURCE_REPO,
    branch: "main",
    commit: "c0d4a7b",
    status: "Succeeded",
    timestamp: "Jun 05, 02:18 PM",
    sandboxDeployed: true,
    testsPassed: true,
    governanceApproved: false,
    submitted: false,
    reviewRequested: false,
  },
  {
    id: "pg-pto-request-v2",
    name: "pto-request-form-v2",
    version: "26.06.05.02",
    bundle: "us-docker.pkg.dev/ukg-eng/strat/es-pages/pto-request-form-v2:6a1f8e2-3bd9-4a02-91ce-22fb19ab77c1",
    repo: SOURCE_REPO,
    branch: "main",
    commit: "6a1f8e2",
    status: "Succeeded",
    timestamp: "Jun 06, 09:41 AM",
    sandboxDeployed: true,
    testsPassed: true,
    governanceApproved: true,
    submitted: false,
    reviewRequested: false,
  },
];

export function BuilderProvider({ children }: { children: ReactNode }) {
  const [builderOpen, setBuilderOpen] = useState(false);
  const [currentStage, setCurrentStageRaw] = useState(1);
  const [buildMode, setBuildMode] = useState<BuildMode>("describe");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [goal, setGoal] = useState(DEFAULT_GOAL);
  const [goalSeeded, setGoalSeeded] = useState(false);
  const [draftSaving, setDraftSaving] = useState(false);
  const [draftSavedAgo, setDraftSavedAgo] = useState("2m ago");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pageDeployments, setPageDeployments] = useState<PageDeployment[]>(SEED_PAGE_DEPLOYMENTS);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [testRun, setTestRun] = useState<TestRunState>(EMPTY_TEST_RUN);
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>(DEFAULT_SELECTED_ASSET_IDS);
  const [connectedAssetIds, setConnectedAssetIds] = useState<string[]>(() =>
    REGISTRY_ASSETS.filter(
      (a) => needsConnection(a) && !DEFAULT_DISCONNECTED_IDS.includes(a.id)
    ).map((a) => a.id)
  );
  const [detailAssetId, setDetailAssetId] = useState<string | null>(null);
  const [prompt, setPrompt] = useState(MOCK_DATA.prompt);

  const [messages, setMessages] = useState<ChatMessage[]>(() => seedMessages(MOCK_DATA.prompt));
  const [colors, setColors] = useState(MOCK_DATA.refine.defaultColors);
  const [labels, setLabels] = useState(MOCK_DATA.refine.defaultLabels);
  const [spacing, setSpacing] = useState(MOCK_DATA.refine.defaultSpacing);

  const saveDraft = () => {
    setDraftSaving(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      setDraftSaving(false);
      setDraftSavedAgo("just now");
    }, 800);
  };

  // Autosave whenever the user moves between steps.
  const setCurrentStage = (stage: number) => {
    setCurrentStageRaw(stage);
    saveDraft();
  };

  const sendMessage = (content: string) => {
    const text = content.trim();
    if (!text) return;
    const stampId = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: `u-${stampId}`, role: "user", content: text },
      { id: `a-${stampId}`, role: "assistant", content: mockReply(text) },
    ]);
  };

  const updateLabel = (
    key: "ptoBalance" | "ptoType" | "submitButton",
    patch: Partial<LabelConfig>
  ) => setLabels((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));

  const toggleAsset = (id: string) => {
    setSelectedAssetIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const clearSelectedAssets = () => setSelectedAssetIds([]);

  const selectedAssets = REGISTRY_ASSETS.filter((a) => selectedAssetIds.includes(a.id));

  const connectAsset = (id: string) =>
    setConnectedAssetIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  const isConnected = (id: string) => connectedAssetIds.includes(id);

  const openDetail = (id: string) => setDetailAssetId(id);
  const closeDetail = () => setDetailAssetId(null);

  const conflicts = detectConflicts(selectedAssetIds);

  const resetTestRun = () => setTestRun(EMPTY_TEST_RUN);

  const recordTestRun = (scenarioId: string, expectationMet: boolean, total: number) =>
    setTestRun((prev) => {
      const passed = new Set(prev.passedIds);
      const failed = new Set(prev.failedIds);
      if (expectationMet) {
        passed.add(scenarioId);
        failed.delete(scenarioId);
      } else {
        failed.add(scenarioId);
        passed.delete(scenarioId);
      }
      return {
        passedIds: [...passed],
        failedIds: [...failed],
        total,
        lastRunAt: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      };
    });

  const reset = () => {
    resetTestRun();
    setCurrentStageRaw(1);
    setBuildMode("describe");
    setLibraryOpen(false);
    setGoal(DEFAULT_GOAL);
    setGoalSeeded(false);
    setDraftSaving(false);
    setDraftSavedAgo("2m ago");
    setSelectedAssetIds(DEFAULT_SELECTED_ASSET_IDS);
    setConnectedAssetIds(
      REGISTRY_ASSETS.filter(
        (a) => needsConnection(a) && !DEFAULT_DISCONNECTED_IDS.includes(a.id)
      ).map((a) => a.id)
    );
    setDetailAssetId(null);
    setPrompt(MOCK_DATA.prompt);
    setMessages(seedMessages(MOCK_DATA.prompt));
    setColors(MOCK_DATA.refine.defaultColors);
    setLabels(MOCK_DATA.refine.defaultLabels);
    setSpacing(MOCK_DATA.refine.defaultSpacing);
  };

  const openBuilder = (goalSeed?: string) => {
    reset();
    if (goalSeed && goalSeed.trim()) {
      setGoal(goalSeed.trim());
      setGoalSeeded(true);
    }
    setBuilderOpen(true);
  };

  const closeBuilder = () => setBuilderOpen(false);

  const patchDeployment = (id: string, patch: Partial<PageDeployment>) =>
    setPageDeployments((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const markSandboxDeployed = (id: string) => patchDeployment(id, { sandboxDeployed: true });
  const markTestsPassed = (id: string) => patchDeployment(id, { testsPassed: true });
  const markGovernanceApproved = (id: string) => patchDeployment(id, { governanceApproved: true });
  const markSubmitted = (id: string) => patchDeployment(id, { submitted: true });

  const stamp = () =>
    new Date().toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

  const submitForReview = (id: string) => {
    const page = pageDeployments.find((p) => p.id === id);
    patchDeployment(id, { reviewRequested: true });
    setNotifications((prev) => [
      {
        id: `ntf-${id}-${Date.now()}`,
        pageId: id,
        channel: "Review",
        severity: "Action Required",
        title: "Page submitted for release approval",
        message: `${page?.name ?? "Page"} (v${page?.version ?? ""}) passed tests and governance and is awaiting final approval before production.`,
        timestamp: stamp(),
        status: "pending",
      },
      ...prev,
    ]);
  };

  const approveNotification = (id: string) => {
    const notif = notifications.find((n) => n.id === id);
    const page = notif?.pageId ? pageDeployments.find((p) => p.id === notif.pageId) : undefined;
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              status: "approved",
              severity: "Success",
              title: "Release approved",
              message: `${page?.name ?? "Page"} (v${page?.version ?? ""}) was approved and promoted to production.`,
            }
          : n
      )
    );
    if (notif?.pageId) markSubmitted(notif.pageId);
  };

  const rejectNotification = (id: string) => {
    const notif = notifications.find((n) => n.id === id);
    const page = notif?.pageId ? pageDeployments.find((p) => p.id === notif.pageId) : undefined;
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              status: "rejected",
              severity: "Action Required",
              title: "Release rejected",
              message: `${page?.name ?? "Page"} (v${page?.version ?? ""}) was sent back for changes and will not be promoted to production.`,
            }
          : n
      )
    );
    if (notif?.pageId) patchDeployment(notif.pageId, { reviewRequested: false });
  };

  const addPageDeployment = (name: string) => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "page";
    const version = MOCK_DATA.test.testingResults.deploymentVersion;
    const now = new Date();
    const timestamp = now.toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    const hash = Math.random().toString(16).slice(2, 9);
    const record: PageDeployment = {
      id: `pg-${slug}-${hash}`,
      name: `${slug}-v1`,
      version,
      bundle: `us-docker.pkg.dev/ukg-eng/strat/es-pages/${slug}-v1:${hash}-auto-generated-from-builder`,
      repo: SOURCE_REPO,
      branch: "main",
      commit: hash,
      status: "Succeeded",
      timestamp,
      // A freshly added page enters the pipeline at the very start — it must be
      // validated & deployed to sandbox, tested, approved, and submitted before
      // it is considered deployed.
      sandboxDeployed: false,
      testsPassed: false,
      governanceApproved: false,
      submitted: false,
      reviewRequested: false,
    };
    setPageDeployments((prev) => [record, ...prev]);
  };

  return (
    <BuilderContext.Provider
      value={{
        builderOpen,
        openBuilder,
        closeBuilder,
        goalSeeded,
        currentStage,
        setCurrentStage,
        buildMode,
        setBuildMode,
        libraryOpen,
        openLibrary: () => setLibraryOpen(true),
        closeLibrary: () => setLibraryOpen(false),
        goal,
        setGoal,
        draftSaving,
        draftSavedAgo,
        saveDraft,
        pageDeployments,
        addPageDeployment,
        markSandboxDeployed,
        markTestsPassed,
        markGovernanceApproved,
        markSubmitted,
        submitForReview,
        notifications,
        approveNotification,
        rejectNotification,
        selectedAssetIds,
        toggleAsset,
        clearSelectedAssets,
        selectedAssets,
        connectedAssetIds,
        connectAsset,
        isConnected,
        detailAssetId,
        openDetail,
        closeDetail,
        conflicts,
        prompt,
        setPrompt,
        messages,
        sendMessage,
        colors,
        setColors,
        labels,
        setLabels,
        updateLabel,
        spacing,
        setSpacing,
        testRun,
        recordTestRun,
        resetTestRun,
        reset,
      }}
    >
      {children}
    </BuilderContext.Provider>
  );
}

export function useBuilder() {
  const ctx = useContext(BuilderContext);
  if (!ctx) throw new Error("useBuilder must be used within BuilderProvider");
  return ctx;
}
