import { useEffect, useRef } from "react";
import { useBuilder } from "./BuilderContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigation } from "./NavigationContext";
import { useLearning } from "./LearningContext";
import { StageRenderer } from "./StageRenderer";
import { plainName, TYPE_PLAIN } from "./mockData";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { ConflictBanner } from "./ConflictBanner";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Loader2,
  Layers,
  X,
  Info,
  AlertTriangle,
  BookOpen,
  LifeBuoy,
} from "lucide-react";

// Goal-language step names replace the technical "Registry / Build / Test".
export const STEPS = [
  { label: "Set up", hint: "Pick what your page needs" },
  { label: "Design", hint: "Shape how it looks" },
  { label: "Test", hint: "Try it with safe sample data" },
  { label: "Review & publish", hint: "Check, then ship" },
];

/* ------------------------------------------------------------------ */
/* Shared: autosave indicator                                          */
/* ------------------------------------------------------------------ */

function SaveState({ className }: { className?: string }) {
  const { draftSaving, draftSavedAgo } = useBuilder();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium",
        draftSaving ? "text-slate-400" : "text-slate-500",
        className
      )}
    >
      {draftSaving ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…
        </>
      ) : (
        <>
          <Check className="w-3.5 h-3.5 text-emerald-500" /> Draft saved ·{" "}
          {draftSavedAgo}
        </>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

export function Header({ builderOpen }: { builderOpen: boolean }) {
  const { goal, saveDraft } = useBuilder();
  const { openOnboarding, openGlossary } = useLearning();

  return (
    <header className="h-16 bg-gradient-to-r from-[#003d3d] to-[#005151] text-white flex items-center justify-between px-6 shrink-0 border-b border-[#003d3d] z-10 sticky top-0">
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-8 h-8 bg-[#E5FF1E] rounded flex items-center justify-center text-[#0F2E2E] font-bold shadow-sm shrink-0">
          CB
        </div>
        <div className="min-w-0">
          <h1 className="font-semibold text-sm leading-tight text-white truncate">
            {builderOpen ? "New page" : "Claude Design Builder"}
          </h1>
          <p className="text-xs text-white/60 truncate">
            {builderOpen ? goal : "Global PTO Request System"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {builderOpen && (
          <span className="hidden md:inline-flex mr-1">
            <SaveStateOnDark />
          </span>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => openGlossary()}
          className="text-white/90 hover:text-white hover:bg-white/10"
          aria-label="Open glossary"
        >
          <BookOpen className="w-4 h-4 sm:mr-1.5" />
          <span className="hidden sm:inline">Glossary</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={openOnboarding}
          className="text-white/90 hover:text-white hover:bg-white/10"
          aria-label="Open the welcome tour"
        >
          <LifeBuoy className="w-4 h-4 sm:mr-1.5" />
          <span className="hidden sm:inline">Help</span>
        </Button>
        {builderOpen && (
          <Button
            variant="ghost"
            size="sm"
            onClick={saveDraft}
            className="text-white/90 hover:text-white hover:bg-white/10 border border-white/20"
          >
            Save draft
          </Button>
        )}
      </div>
    </header>
  );
}

// Autosave indicator tuned for the dark header.
function SaveStateOnDark() {
  const { draftSaving, draftSavedAgo } = useBuilder();
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/70">
      {draftSaving ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…
        </>
      ) : (
        <>
          <Check className="w-3.5 h-3.5 text-[#E5FF1E]" /> Saved {draftSavedAgo}
        </>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Progress rail                                                       */
/* ------------------------------------------------------------------ */

function BackToPages() {
  const { closeBuilder, reset } = useBuilder();
  const { setActiveSection } = useNavigation();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors shrink-0">
          <ArrowLeft className="w-4 h-4" /> Pages
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Leave the builder?</AlertDialogTitle>
          <AlertDialogDescription>
            Your draft is saved automatically, so you can pick this page back up
            anytime from the Pages list.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep building</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              closeBuilder();
              reset();
              setActiveSection("pages");
            }}
            className="bg-[#005151] hover:bg-[#003d3d]"
          >
            Save & leave
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function ProgressRail() {
  const { currentStage, setCurrentStage } = useBuilder();

  return (
    <div className="bg-white border-b border-slate-200 px-6 py-3 shrink-0 shadow-sm z-10">
      <div className="flex items-center gap-4">
        <BackToPages />
        <div className="h-5 w-px bg-slate-200 shrink-0" />

        {/* Steps */}
        <ol className="flex items-center gap-1 sm:gap-2 flex-1 min-w-0">
          {STEPS.map((step, idx) => {
            const stepNum = idx + 1;
            const isCompleted = stepNum < currentStage;
            const isActive = stepNum === currentStage;
            const reachable = stepNum <= currentStage;

            return (
              <li key={step.label} className="flex items-center min-w-0">
                <button
                  onClick={() => reachable && setCurrentStage(stepNum)}
                  disabled={!reachable}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-full pl-1.5 pr-3 py-1.5 transition-colors min-w-0",
                    isActive
                      ? "bg-[#005151]/8"
                      : reachable
                      ? "hover:bg-slate-50 cursor-pointer"
                      : "cursor-default"
                  )}
                >
                  <span
                    className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-colors",
                      isCompleted
                        ? "bg-[#005151] text-white"
                        : isActive
                        ? "bg-[#005151] text-white ring-4 ring-[#005151]/15"
                        : "bg-slate-100 text-slate-400 border border-slate-200"
                    )}
                  >
                    {isCompleted ? <Check className="w-4 h-4" /> : stepNum}
                  </span>
                  <span className="min-w-0 text-left">
                    <span
                      className={cn(
                        "block text-sm font-semibold leading-tight truncate",
                        isActive
                          ? "text-[#005151]"
                          : isCompleted
                          ? "text-slate-900"
                          : "text-slate-400"
                      )}
                    >
                      {step.label}
                    </span>
                    {isActive && (
                      <span className="block text-[11px] text-slate-500 leading-tight truncate">
                        {step.hint}
                      </span>
                    )}
                  </span>
                </button>
                {idx < STEPS.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-slate-300 mx-0.5 sm:mx-1 shrink-0" />
                )}
              </li>
            );
          })}
        </ol>

        {/* Inline save-state lives with the progress, not in a separate pill */}
        <SaveState className="hidden lg:inline-flex shrink-0" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Selection summary popover                                           */
/* ------------------------------------------------------------------ */

function SelectionSummary() {
  const { selectedAssets, toggleAsset, conflicts } = useBuilder();
  const count = selectedAssets.length;
  const hasConflict = conflicts.length > 0;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
            hasConflict
              ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
              : count > 0
              ? "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              : "border-slate-200 bg-white text-slate-400"
          )}
        >
          {hasConflict ? (
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          ) : (
            <Layers className="w-4 h-4 text-[#005151]" />
          )}
          {count} building {count === 1 ? "block" : "blocks"}
          {hasConflict && (
            <span className="text-xs font-semibold">
              · {conflicts.length} {conflicts.length === 1 ? "conflict" : "conflicts"}
            </span>
          )}
          <ChevronRight className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" side="top" className="w-80 p-0">
        {hasConflict && (
          <div className="px-3 pt-3">
            <ConflictBanner />
          </div>
        )}
        <div className="px-4 py-3 border-b border-slate-100">
          <p className="text-sm font-semibold text-slate-900">
            Building blocks in this page
          </p>
          <p className="text-xs text-slate-500">
            These power what your page can do. Remove any you don't need.
          </p>
        </div>
        <div className="max-h-72 overflow-y-auto py-1">
          {count === 0 ? (
            <p className="px-4 py-6 text-sm text-slate-400 text-center">
              Nothing added yet.
            </p>
          ) : (
            selectedAssets.map((asset) => (
              <div
                key={asset.id}
                className="flex items-start gap-2 px-4 py-2 hover:bg-slate-50 group"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-slate-800 leading-tight truncate">
                    {plainName(asset)}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-tight truncate">
                    {TYPE_PLAIN[asset.type]} · {asset.name}
                  </div>
                </div>
                <button
                  onClick={() => toggleAsset(asset.id)}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 transition-opacity shrink-0 mt-0.5"
                  aria-label={`Remove ${plainName(asset)}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* ------------------------------------------------------------------ */
/* Footer action bar                                                   */
/* ------------------------------------------------------------------ */

function FooterActionBar() {
  const { currentStage, setCurrentStage, selectedAssets } = useBuilder();

  const noBlocks = selectedAssets.length === 0;

  const back =
    currentStage > 1
      ? { label: "Back", onClick: () => setCurrentStage(currentStage - 1) }
      : null;

  let nextLabel = "";
  let nextDisabled = false;
  let disabledReason = "";
  let onNext: () => void = () => {};

  if (currentStage === 1) {
    nextLabel = "Next: design your page";
    nextDisabled = noBlocks;
    disabledReason = "Add at least one building block to continue.";
    onNext = () => setCurrentStage(2);
  } else if (currentStage === 2) {
    nextLabel = "Next: test your page";
    onNext = () => setCurrentStage(3);
  } else if (currentStage === 3) {
    nextLabel = "Next: review & publish";
    onNext = () => setCurrentStage(4);
  } else {
    nextLabel = "Publish page";
    onNext = () => setCurrentStage(4);
  }

  return (
    <div className="bg-white border-t border-slate-200 px-6 py-3 shrink-0 z-10">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {back ? (
            <Button
              variant="ghost"
              onClick={back.onClick}
              className="text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> {back.label}
            </Button>
          ) : (
            <span className="text-xs text-slate-400">Step {currentStage} of {STEPS.length}</span>
          )}
          {currentStage < 3 && <SelectionSummary />}
        </div>

        <div className="flex items-center gap-3">
          {nextDisabled && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Info className="w-3.5 h-3.5 text-amber-500" />
              {disabledReason}
            </span>
          )}
          <Button
            onClick={onNext}
            disabled={nextDisabled}
            className="bg-[#005151] hover:bg-[#003d3d] disabled:opacity-60"
          >
            {nextLabel}
            {currentStage < 4 ? (
              <ChevronRight className="w-4 h-4 ml-1.5" />
            ) : (
              <Check className="w-4 h-4 ml-1.5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Workspace                                                           */
/* ------------------------------------------------------------------ */

// Surfaces an immediate, non-blocking toast the moment a newly added block
// introduces a conflict — so adding a clashing block never fails silently.
function ConflictToast() {
  const { conflicts } = useBuilder();
  const { toast } = useToast();
  const seen = useRef<Set<string>>(new Set());

  useEffect(() => {
    const fresh = conflicts.filter((c) => !seen.current.has(c.ids.join("+")));
    if (fresh.length > 0) {
      const c = fresh[0];
      toast({ title: c.title, description: c.resolution });
    }
    seen.current = new Set(conflicts.map((c) => c.ids.join("+")));
  }, [conflicts, toast]);

  return null;
}

export function BuilderWorkspace() {
  const { currentStage } = useBuilder();

  return (
    <>
      <ConflictToast />
      <ProgressRail />

      <div className="flex-1 flex overflow-hidden min-h-0">
        {currentStage === 2 ? (
          <div className="flex-1 min-h-0">
            <StageRenderer />
          </div>
        ) : (
          <main className="flex-1 overflow-y-auto p-6 md:p-8 relative">
            <div
              className={cn(
                "mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500",
                currentStage === 3 ? "max-w-7xl" : "max-w-5xl"
              )}
            >
              <StageRenderer />
            </div>
          </main>
        )}
      </div>

      <FooterActionBar />
    </>
  );
}
