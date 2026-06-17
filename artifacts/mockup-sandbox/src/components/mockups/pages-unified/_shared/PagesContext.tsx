import { createContext, useContext, useMemo, useState, ReactNode } from "react";
import {
  SEED_PAGES,
  PageRecord,
  PageVersion,
  ReviewComment,
  AgentReviewSummary,
} from "./pagesData";

export type ViewMode = "owner" | "reviewer";

type PagesState = {
  pages: PageRecord[];

  // Detail navigation
  selectedPageId: string | null;
  selectedPage: PageRecord | null;
  openPage: (id: string) => void;
  closePage: () => void;

  // Perspective toggle (owner vs the assigned reviewer)
  viewMode: ViewMode;
  setViewMode: (m: ViewMode) => void;

  // Lifecycle actions (mock — no real git / CI)
  startEdit: (id: string) => void; // begins a new draft version, back to Draft
  submitForReview: (id: string, reviewerId: string) => void;
  publish: (id: string) => void;
  restoreVersion: (id: string, versionId: string) => void;

  // Review workflow
  addComment: (id: string, text: string, anchor?: string) => void;
  approveReview: (id: string) => void;
  requestChanges: (id: string) => void;

  // Agent summary
  summarizing: boolean;
  regenerateSummary: (id: string) => void;
};

const PagesContext = createContext<PagesState | null>(null);

function nextVersion(page: PageRecord): { id: string; label: string } {
  const max = page.versions.reduce((m, v) => {
    const n = parseInt(v.label.replace(/\D+/g, ""), 10);
    return Number.isFinite(n) ? Math.max(m, n) : m;
  }, 0);
  const num = max + 1;
  return { id: `${page.id}-v${num}`, label: `Version ${num}` };
}

export function PagesProvider({
  children,
  initialPageId = null,
  initialViewMode = "owner",
}: {
  children: ReactNode;
  initialPageId?: string | null;
  initialViewMode?: ViewMode;
}) {
  const [pages, setPages] = useState<PageRecord[]>(SEED_PAGES);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(initialPageId);
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode);
  const [summarizing, setSummarizing] = useState(false);

  const selectedPage = useMemo(
    () => pages.find((p) => p.id === selectedPageId) ?? null,
    [pages, selectedPageId]
  );

  const patch = (id: string, fn: (p: PageRecord) => PageRecord) =>
    setPages((prev) => prev.map((p) => (p.id === id ? fn(p) : p)));

  const openPage = (id: string) => {
    setSelectedPageId(id);
    setViewMode("owner");
  };
  const closePage = () => setSelectedPageId(null);

  const startEdit = (id: string) =>
    patch(id, (p) => {
      const v = nextVersion(p);
      const newVersion: PageVersion = {
        id: v.id,
        label: v.label,
        state: "Draft",
        date: "Just now",
        author: p.owner,
        summary: "New draft — describe your change before sending for review.",
        isCurrent: true,
      };
      return {
        ...p,
        status: "Draft",
        reviewerId: null,
        updated: "just now",
        versions: [newVersion, ...p.versions.map((x) => ({ ...x, isCurrent: false }))],
      };
    });

  const submitForReview = (id: string, reviewerId: string) =>
    patch(id, (p) => ({
      ...p,
      status: "In review",
      reviewerId,
      updated: "just now",
      versions: p.versions.map((v) =>
        v.isCurrent ? { ...v, state: "In review" } : v
      ),
    }));

  const publish = (id: string) =>
    patch(id, (p) => ({
      ...p,
      status: "Published",
      reviewerId: null,
      updated: "just now",
      versions: p.versions.map((v) =>
        v.isCurrent
          ? { ...v, state: "Published" }
          : v.state === "Published"
          ? { ...v, state: "Archived" }
          : v
      ),
    }));

  const restoreVersion = (id: string, versionId: string) =>
    patch(id, (p) => {
      const source = p.versions.find((v) => v.id === versionId);
      if (!source) return p;
      const v = nextVersion(p);
      const restored: PageVersion = {
        id: v.id,
        label: v.label,
        state: "Draft",
        date: "Just now",
        author: p.owner,
        summary: `Restored from ${source.label} — “${source.summary}”`,
        isCurrent: true,
      };
      return {
        ...p,
        status: "Draft",
        reviewerId: null,
        updated: "just now",
        versions: [restored, ...p.versions.map((x) => ({ ...x, isCurrent: false }))],
      };
    });

  const addComment = (id: string, text: string, anchor?: string) => {
    const t = text.trim();
    if (!t) return;
    patch(id, (p) => {
      const comment: ReviewComment = {
        id: `c-${Date.now()}`,
        author: viewMode === "reviewer" ? "You (reviewer)" : p.owner,
        initials: viewMode === "reviewer" ? "YR" : p.ownerInitials,
        role: viewMode === "reviewer" ? "Reviewer" : "Owner",
        text: t,
        anchor,
        time: "just now",
        resolved: false,
      };
      return { ...p, comments: [...p.comments, comment] };
    });
  };

  const approveReview = (id: string) => publish(id);

  const requestChanges = (id: string) =>
    patch(id, (p) => ({
      ...p,
      status: "Draft",
      reviewerId: null,
      updated: "just now",
      versions: p.versions.map((v) =>
        v.isCurrent ? { ...v, state: "Draft" } : v
      ),
    }));

  const regenerateSummary = (id: string) => {
    setSummarizing(true);
    setTimeout(() => {
      const refreshed: AgentReviewSummary = {
        goal: "Let employees see live team PTO balances so managers can plan coverage before approving time off.",
        changes: [
          "Renamed balance columns to plain language (“Days available”).",
          "Added a read-only live Timekeeping feed beside each balance.",
          "Kept visibility Internal — only managers and HR can open it.",
        ],
        recommendation:
          "Safe to publish. No write-back to UKG systems; the one live connection is read-only. Next step: approve, and the platform will roll it out for you.",
      };
      patch(id, (p) => ({ ...p, agentSummary: refreshed }));
      setSummarizing(false);
    }, 900);
  };

  return (
    <PagesContext.Provider
      value={{
        pages,
        selectedPageId,
        selectedPage,
        openPage,
        closePage,
        viewMode,
        setViewMode,
        startEdit,
        submitForReview,
        publish,
        restoreVersion,
        addComment,
        approveReview,
        requestChanges,
        summarizing,
        regenerateSummary,
      }}
    >
      {children}
    </PagesContext.Provider>
  );
}

export function usePages() {
  const ctx = useContext(PagesContext);
  if (!ctx) throw new Error("usePages must be used within PagesProvider");
  return ctx;
}
