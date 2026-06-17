import { useState } from "react";
import { usePages } from "./PagesContext";
import {
  LIFECYCLE,
  statusIndex,
  PageRecord,
  PageVersion,
  REVIEWERS,
  reviewerById,
  PageStatus,
} from "./pagesData";
import { PublishExplainer } from "./PublishExplainer";
import { PageInsights } from "./PageInsights";
import { SharePanel } from "./SharePanel";
import { SubmitFlowExplainer } from "./SubmitFlowExplainer";
import { InfoTip } from "./InfoTip";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Check,
  Pencil,
  Send,
  Globe,
  Lock,
  History,
  RotateCcw,
  Sparkles,
  Loader2,
  MessageSquare,
  ShieldCheck,
  CircleDot,
  Clock,
  UserCheck,
  PenLine,
  ThumbsUp,
  LayoutDashboard,
  BarChart3,
  Share2,
} from "lucide-react";

const STATUS_BADGE: Record<PageStatus, string> = {
  Published: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Draft: "bg-slate-50 text-slate-500 border-slate-200",
  "In review": "bg-amber-50 text-amber-700 border-amber-200",
};

function Avatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-[#005151]/10 text-[#005151] text-xs font-semibold shrink-0",
        className
      )}
    >
      {initials}
    </span>
  );
}

export function PageDetailView() {
  const { selectedPage, closePage, viewMode, setViewMode } = usePages();
  if (!selectedPage) return null;
  const page = selectedPage;

  return (
    <div className="space-y-6">
      {/* Back + header */}
      <div>
        <button
          onClick={closePage}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> All pages
        </button>

        <div className="mt-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {page.name}
              </h2>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] uppercase tracking-wide shadow-none",
                  STATUS_BADGE[page.status]
                )}
              >
                {page.status}
              </Badge>
            </div>
            <div className="flex items-center gap-3 mt-1.5 text-sm text-slate-500">
              <span className="font-mono">{page.route}</span>
              <span className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5">
                {page.visibility === "Public" ? (
                  <Globe className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                )}
                {page.visibility}
              </span>
              <span className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Avatar initials={page.ownerInitials} className="w-5 h-5" />
                {page.owner}
              </span>
            </div>
          </div>

          <ViewToggle mode={viewMode} onChange={setViewMode} />
        </div>
      </div>

      {/* Lifecycle stepper */}
      <LifecycleStepper status={page.status} />

      {/* Body switches on perspective */}
      {viewMode === "owner" ? (
        <OwnerView page={page} />
      ) : (
        <ReviewerPanel page={page} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Owner view — Overview / Insights / Share sub-navigation            */
/* ------------------------------------------------------------------ */

type OwnerTab = "overview" | "insights" | "share";

function OwnerView({ page }: { page: PageRecord }) {
  const [tab, setTab] = useState<OwnerTab>("overview");
  const published = page.status === "Published";

  const tabs: { id: OwnerTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "insights", label: "Insights", icon: BarChart3 },
    { id: "share", label: "Share", icon: Share2 },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200">
        <nav className="flex items-center gap-1 -mb-px">
          {tabs.map((t) => {
            const active = tab === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors",
                  active
                    ? "border-[#005151] text-[#005151]"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                )}
              >
                <Icon className="w-4 h-4" />
                {t.label}
                {t.id === "insights" && published && page.insights?.issues.length ? (
                  <span className="ml-0.5 w-1.5 h-1.5 rounded-full bg-amber-400" />
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {tab === "overview" && <OwnerPanel page={page} />}
      {tab === "insights" && <PageInsights page={page} />}
      {tab === "share" && <SharePanel page={page} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Perspective toggle                                                  */
/* ------------------------------------------------------------------ */

function ViewToggle({
  mode,
  onChange,
}: {
  mode: "owner" | "reviewer";
  onChange: (m: "owner" | "reviewer") => void;
}) {
  return (
    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1 shrink-0 self-start">
      {(
        [
          { id: "owner", label: "Owner view", icon: Pencil },
          { id: "reviewer", label: "Reviewer view", icon: UserCheck },
        ] as const
      ).map((opt) => {
        const active = mode === opt.id;
        const Icon = opt.icon;
        return (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              active
                ? "bg-[#005151] text-white"
                : "text-slate-500 hover:text-slate-900"
            )}
          >
            <Icon className="w-4 h-4" />
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Lifecycle stepper                                                   */
/* ------------------------------------------------------------------ */

function LifecycleStepper({ status }: { status: PageStatus }) {
  const active = statusIndex(status);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <ol className="flex items-stretch gap-2">
        {LIFECYCLE.map((stage, idx) => {
          const isDone = idx < active;
          const isActive = idx === active;
          return (
            <li key={stage.status} className="flex-1 flex items-center gap-2 min-w-0">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0",
                      isDone
                        ? "bg-[#005151] text-white"
                        : isActive
                        ? "bg-[#005151] text-white ring-4 ring-[#005151]/15"
                        : "bg-slate-100 text-slate-400 border border-slate-200"
                    )}
                  >
                    {isDone ? <Check className="w-4 h-4" /> : idx + 1}
                  </span>
                  <span
                    className={cn(
                      "text-sm font-semibold truncate",
                      isActive
                        ? "text-[#005151]"
                        : isDone
                        ? "text-slate-900"
                        : "text-slate-400"
                    )}
                  >
                    {stage.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5 leading-snug pl-9">
                  {stage.blurb}
                </p>
              </div>
              {idx < LIFECYCLE.length - 1 && (
                <div className="h-px w-6 bg-slate-200 shrink-0 self-start mt-3.5" />
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-4 flex items-start gap-2 rounded-lg bg-[#005151]/[0.04] border border-[#005151]/10 px-3.5 py-2.5">
        <RotateCcw className="w-4 h-4 text-[#005151] mt-0.5 shrink-0" />
        <p className="text-xs text-slate-600 leading-relaxed">
          <span className="font-semibold text-slate-800">Editing is always safe.</span>{" "}
          Changing a published page starts a fresh version
          <InfoTip term="version" className="mx-0.5" /> as a draft — the live page
          keeps running until your new version is reviewed and published.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Owner panel                                                         */
/* ------------------------------------------------------------------ */

function OwnerPanel({ page }: { page: PageRecord }) {
  const [editorOpen, setEditorOpen] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-6">
        <NextStepCard page={page} onEdit={() => setEditorOpen(true)} />
        {page.status === "Draft" && (
          <DraftEditorCard
            page={page}
            open={editorOpen}
            onOpenChange={setEditorOpen}
          />
        )}
        {page.submitFlow && <SubmitFlowExplainer flow={page.submitFlow} defaultOpen={false} />}
        <PublishExplainer />
      </div>
      <div className="lg:col-span-2">
        <VersionHistory page={page} />
      </div>
    </div>
  );
}

function NextStepCard({
  page,
  onEdit,
}: {
  page: PageRecord;
  onEdit: () => void;
}) {
  const { startEdit, publish } = usePages();
  const [submitOpen, setSubmitOpen] = useState(false);
  const reviewer = reviewerById(page.reviewerId);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-bold text-slate-900">What's next</h3>

      {page.status === "Draft" && (
        <>
          <p className="text-sm text-slate-500 mt-1 leading-relaxed">
            This page is a draft. When it's ready, send it to a reviewer — they'll
            check it before anything goes live.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              onClick={() => setSubmitOpen(true)}
              className="bg-[#005151] hover:bg-[#003d3d] text-white"
            >
              <Send className="w-4 h-4 mr-1.5" /> Send for review
            </Button>
            <Button
              variant="outline"
              className="text-slate-700"
              onClick={onEdit}
            >
              <Pencil className="w-4 h-4 mr-1.5" /> Keep editing
            </Button>
          </div>
        </>
      )}

      {page.status === "In review" && (
        <>
          <div className="mt-3 flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
            <Clock className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-amber-900">
                Waiting on {reviewer?.name ?? "a reviewer"}
              </p>
              <p className="text-xs text-amber-700">
                {reviewer ? `${reviewer.role} · ` : ""}They'll approve it or ask for
                changes. You'll be notified either way.
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-3">
            Switch to <span className="font-semibold">Reviewer view</span> to see
            exactly what they see.
          </p>
        </>
      )}

      {page.status === "Published" && (
        <>
          <p className="text-sm text-slate-500 mt-1 leading-relaxed">
            This page is live. To change it, start a new version — the current one
            keeps serving everyone until your update is reviewed and published.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              onClick={() => {
                startEdit(page.id);
                onEdit();
              }}
              className="bg-[#005151] hover:bg-[#003d3d] text-white"
            >
              <Pencil className="w-4 h-4 mr-1.5" /> Edit page (new version)
            </Button>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              The live page stays untouched while you edit.
            </span>
          </div>
        </>
      )}

      <SubmitForReviewDialog
        open={submitOpen}
        onOpenChange={setSubmitOpen}
        pageId={page.id}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Draft editor (owner) — appears after "Edit page (new version)"      */
/* ------------------------------------------------------------------ */

function DraftEditorCard({
  page,
  open,
  onOpenChange,
}: {
  page: PageRecord;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [heading, setHeading] = useState(page.name);
  const [body, setBody] = useState(
    "Employees can see their live time-off balances here so managers can plan coverage before approving requests."
  );
  const [colName, setColName] = useState("Days available");
  const [saved, setSaved] = useState(false);

  if (!open) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PenLine className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-bold text-slate-900">Editor</h3>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(true)}
            className="text-slate-700"
          >
            <Pencil className="w-3.5 h-3.5 mr-1.5" /> Open editor
          </Button>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          {saved
            ? "Your changes are saved to this draft. Reopen the editor to keep working."
            : "Open the editor to change this draft's content. Nothing goes live until it's reviewed and published."}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#005151]/30 ring-1 ring-[#005151]/10 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <PenLine className="w-4 h-4 text-[#005151]" />
          <h3 className="text-sm font-bold text-slate-900">Editing draft</h3>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          Live page untouched
        </span>
      </div>

      <div className="mt-4 space-y-3">
        <div>
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            Page heading
          </label>
          <input
            value={heading}
            onChange={(e) => {
              setHeading(e.target.value);
              setSaved(false);
            }}
            className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-[#005151]/40 focus:ring-1 focus:ring-[#005151]/20"
          />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            Intro text
          </label>
          <Textarea
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              setSaved(false);
            }}
            rows={3}
            className="mt-1 text-sm"
          />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
            Balance column label
          </label>
          <input
            value={colName}
            onChange={(e) => {
              setColName(e.target.value);
              setSaved(false);
            }}
            className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-[#005151]/40 focus:ring-1 focus:ring-[#005151]/20"
          />
        </div>
      </div>

      {/* Live preview */}
      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/60 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Preview
        </p>
        <h4 className="text-base font-bold text-slate-900">{heading}</h4>
        <p className="text-sm text-slate-600 mt-1 leading-relaxed">{body}</p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <span className="text-slate-400 font-medium">Employee</span>
          <span className="text-slate-400 font-medium">{colName}</span>
          <span className="text-slate-700">Dana W.</span>
          <span className="text-slate-700">12 days</span>
          <span className="text-slate-700">Priya S.</span>
          <span className="text-slate-700">7 days</span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Button
          onClick={() => {
            setSaved(true);
            onOpenChange(false);
          }}
          className="bg-[#005151] hover:bg-[#003d3d] text-white"
        >
          <Check className="w-4 h-4 mr-1.5" /> Save changes
        </Button>
        <Button
          variant="ghost"
          onClick={() => onOpenChange(false)}
          className="text-slate-500"
        >
          Close editor
        </Button>
        {saved && (
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600">
            <Check className="w-3.5 h-3.5" /> Saved
          </span>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Submit-for-review dialog (reviewer assignment)                      */
/* ------------------------------------------------------------------ */

function SubmitForReviewDialog({
  open,
  onOpenChange,
  pageId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  pageId: string;
}) {
  const { submitForReview } = usePages();
  const [reviewerId, setReviewerId] = useState<string>(REVIEWERS[0].id);
  const [note, setNote] = useState("");

  const submit = () => {
    submitForReview(pageId, reviewerId);
    onOpenChange(false);
    setNote("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Send for review</DialogTitle>
          <DialogDescription>
            Pick who should check this page before it goes live. They'll get the
            changes, your note, and an agent summary to review.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Reviewer
            </label>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {REVIEWERS.map((r) => {
                const active = r.id === reviewerId;
                return (
                  <button
                    key={r.id}
                    onClick={() => setReviewerId(r.id)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                      active
                        ? "border-[#005151] ring-1 ring-[#005151]/20 bg-[#005151]/[0.03]"
                        : "border-slate-200 hover:bg-slate-50"
                    )}
                  >
                    <Avatar initials={r.initials} className="w-8 h-8" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-800 truncate">
                        {r.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate">{r.role}</div>
                    </div>
                    {active && (
                      <Check className="w-4 h-4 text-[#005151] ml-auto shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Note for the reviewer{" "}
              <span className="font-normal normal-case text-slate-400">(optional)</span>
            </label>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Anything they should focus on?"
              className="mt-2 resize-none"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={submit}
            className="bg-[#005151] hover:bg-[#003d3d] text-white"
          >
            <Send className="w-4 h-4 mr-1.5" /> Send for review
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Version history + restore                                           */
/* ------------------------------------------------------------------ */

function VersionHistory({ page }: { page: PageRecord }) {
  const { restoreVersion } = usePages();
  const [restoreTarget, setRestoreTarget] = useState<PageVersion | null>(null);

  const VERSION_BADGE: Record<PageVersion["state"], string> = {
    Published: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "In review": "bg-amber-50 text-amber-700 border-amber-200",
    Draft: "bg-slate-100 text-slate-600 border-slate-200",
    Archived: "bg-slate-50 text-slate-400 border-slate-200",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2">
        <History className="w-4 h-4 text-slate-400" />
        <h3 className="text-sm font-bold text-slate-900">Version history</h3>
      </div>
      <p className="text-xs text-slate-500 mt-1">
        Every published version is kept. Restore any of them in one click.
      </p>

      <ol className="mt-4 relative">
        {page.versions.map((v, i) => (
          <li key={v.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "w-2.5 h-2.5 rounded-full mt-1.5 shrink-0",
                  v.isCurrent ? "bg-[#005151]" : "bg-slate-300"
                )}
              />
              {i < page.versions.length - 1 && (
                <span className="w-px flex-1 bg-slate-200 my-1" />
              )}
            </div>
            <div className="pb-5 min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-slate-800">
                  {v.label}
                </span>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[10px] uppercase tracking-wide shadow-none",
                    VERSION_BADGE[v.state]
                  )}
                >
                  {v.state}
                </Badge>
                {v.isCurrent && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#005151]">
                    <CircleDot className="w-3 h-3" /> Current
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {v.summary}
              </p>
              <div className="text-[11px] text-slate-400 mt-1">
                {v.author} · {v.date}
              </div>
              {!v.isCurrent && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRestoreTarget(v)}
                  className="mt-2 h-7 text-xs text-[#005151] border-[#005151]/30 hover:bg-[#005151]/5"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Restore this version
                </Button>
              )}
            </div>
          </li>
        ))}
      </ol>

      <AlertDialog
        open={Boolean(restoreTarget)}
        onOpenChange={(v) => !v && setRestoreTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Restore {restoreTarget?.label}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This brings back the content from {restoreTarget?.label} as a new
              draft. Nothing goes live until you send it for review and it's
              published — so the current page stays safe.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (restoreTarget) restoreVersion(page.id, restoreTarget.id);
                setRestoreTarget(null);
              }}
              className="bg-[#005151] hover:bg-[#003d3d]"
            >
              <RotateCcw className="w-4 h-4 mr-1.5" /> Restore as draft
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reviewer panel                                                      */
/* ------------------------------------------------------------------ */

function ReviewerPanel({ page }: { page: PageRecord }) {
  if (page.status !== "In review") {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center">
        <UserCheck className="w-8 h-8 text-slate-300 mx-auto" />
        <p className="text-sm font-semibold text-slate-700 mt-3">
          Nothing waiting for review
        </p>
        <p className="text-sm text-slate-500 mt-1">
          This page is{" "}
          <span className="font-medium">{page.status.toLowerCase()}</span>. When the
          owner sends a new version for review, it shows up here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-6">
        <AgentSummaryCard page={page} />
        <InlineEditCard page={page} />
      </div>
      <div className="lg:col-span-2">
        <CommentsCard page={page} />
      </div>
    </div>
  );
}

function AgentSummaryCard({ page }: { page: PageRecord }) {
  const { summarizing, regenerateSummary, approveReview, requestChanges } = usePages();
  const s = page.agentSummary;

  return (
    <div className="rounded-xl border border-[#005151]/15 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#005151] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[#E5FF1E]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Agent review brief</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              What this page is for, what changed, and how to proceed.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => regenerateSummary(page.id)}
          disabled={summarizing}
          className="shrink-0 text-[#005151] border-[#005151]/30 hover:bg-[#005151]/5"
        >
          {summarizing ? (
            <>
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Summarizing…
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 mr-1.5" /> Ask agent to summarize
            </>
          )}
        </Button>
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <SummaryLabel>Goal</SummaryLabel>
          <p className="text-sm text-slate-700 leading-relaxed">{s.goal}</p>
        </div>
        <div>
          <SummaryLabel>What changed</SummaryLabel>
          <ul className="space-y-1.5">
            {s.changes.map((c, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <PenLine className="w-4 h-4 text-[#005151] mt-0.5 shrink-0" />
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg bg-emerald-50/70 border border-emerald-100 p-3.5">
          <SummaryLabel>How to proceed</SummaryLabel>
          <p className="text-sm text-emerald-900 leading-relaxed">
            {s.recommendation}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
        <Button
          onClick={() => approveReview(page.id)}
          className="bg-[#005151] hover:bg-[#003d3d] text-white"
        >
          <ThumbsUp className="w-4 h-4 mr-1.5" /> Approve &amp; publish
        </Button>
        <Button
          variant="outline"
          onClick={() => requestChanges(page.id)}
          className="text-amber-700 border-amber-300 hover:bg-amber-50"
        >
          <Pencil className="w-4 h-4 mr-1.5" /> Request changes
        </Button>
        <span className="text-xs text-slate-400">
          Approving lets the platform publish it for you.
        </span>
      </div>
    </div>
  );
}

function SummaryLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
      {children}
    </p>
  );
}

function InlineEditCard({ page }: { page: PageRecord }) {
  const [editing, setEditing] = useState(false);
  const [heading, setHeading] = useState("Team time-off balances");
  const [colName, setColName] = useState("Days available");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <PenLine className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-900">Inline edit</h3>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-500">
          Make small fixes here
          <Switch checked={editing} onCheckedChange={setEditing} />
        </label>
      </div>
      <p className="text-xs text-slate-500 mt-1">
        Reviewers can correct copy directly instead of bouncing the page back for a
        full edit.
      </p>

      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/60 p-4">
        {editing ? (
          <div className="space-y-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase">
                Section heading
              </label>
              <input
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#005151]/30 ring-1 ring-[#005151]/10 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase">
                Balance column label
              </label>
              <input
                value={colName}
                onChange={(e) => setColName(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#005151]/30 ring-1 ring-[#005151]/10 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Button
                size="sm"
                onClick={() => setEditing(false)}
                className="bg-[#005151] hover:bg-[#003d3d] text-white h-8"
              >
                <Check className="w-3.5 h-3.5 mr-1.5" /> Save edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setEditing(false)}
                className="h-8 text-slate-500"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <h4 className="text-base font-bold text-slate-900">{heading}</h4>
            <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
              <span className="text-slate-400 font-medium">Employee</span>
              <span className="text-slate-400 font-medium">{colName}</span>
              <span className="text-slate-700">Dana W.</span>
              <span className="text-slate-700">12 days</span>
              <span className="text-slate-700">Priya S.</span>
              <span className="text-slate-700">7 days</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-3">
              Toggle “Make small fixes here” to edit this copy in place.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function CommentsCard({ page }: { page: PageRecord }) {
  const { addComment } = usePages();
  const [draft, setDraft] = useState("");

  const send = () => {
    addComment(page.id, draft);
    setDraft("");
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col">
      <div className="flex items-center gap-2">
        <MessageSquare className="w-4 h-4 text-slate-400" />
        <h3 className="text-sm font-bold text-slate-900">Review comments</h3>
        <span className="ml-auto text-xs text-slate-400">
          {page.comments.length}
        </span>
      </div>

      <div className="mt-4 space-y-4 flex-1">
        {page.comments.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">
            No comments yet. Leave the first note for the owner.
          </p>
        ) : (
          page.comments.map((c) => (
            <div key={c.id} className="flex gap-3">
              <Avatar initials={c.initials} className="w-7 h-7 mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-slate-800">
                    {c.author}
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[9px] uppercase tracking-wide shadow-none",
                      c.role === "Reviewer"
                        ? "bg-[#005151]/10 text-[#005151] border-[#005151]/20"
                        : "bg-slate-100 text-slate-500 border-slate-200"
                    )}
                  >
                    {c.role}
                  </Badge>
                  <span className="text-[11px] text-slate-400">{c.time}</span>
                </div>
                {c.anchor && (
                  <span className="inline-block mt-1 text-[10px] font-medium text-slate-500 bg-slate-100 rounded px-1.5 py-0.5">
                    on {c.anchor}
                  </span>
                )}
                <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                  {c.text}
                </p>
                {c.resolved && (
                  <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-medium text-emerald-600">
                    <Check className="w-3 h-3" /> Resolved
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a comment for the owner…"
          rows={2}
          className="resize-none"
        />
        <div className="flex justify-end mt-2">
          <Button
            size="sm"
            onClick={send}
            disabled={!draft.trim()}
            className="bg-[#005151] hover:bg-[#003d3d] text-white disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5 mr-1.5" /> Comment
          </Button>
        </div>
      </div>
    </div>
  );
}
