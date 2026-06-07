import { useBuilder } from "./BuilderContext";
import { useNavigation } from "./NavigationContext";
import { Sidebar } from "./Sidebar";
import { StageRenderer } from "./stages/StageRenderer";
import { SectionRenderer } from "./sections/SectionRenderer";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { CheckCircle2, ChevronLeft, ChevronRight, Boxes, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

const STAGES = ["Registry", "Prompt", "Refine", "Test"];

export function Shell() {
  const { activeSection } = useNavigation();
  const isBuilder = activeSection === "asset-registry";

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header isBuilder={isBuilder} />
        {isBuilder ? <BuilderWorkspace /> : <SectionWorkspace />}
      </div>
    </div>
  );
}

function Header({ isBuilder }: { isBuilder: boolean }) {
  const { currentStage, reset } = useBuilder();
  const { setActiveSection } = useNavigation();

  return (
    <header className="h-16 bg-slate-900 text-white flex items-center justify-between px-6 shrink-0 border-b border-slate-800 z-10 sticky top-0">
      <div className="flex items-center gap-4">
        <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold shadow-sm">
          CB
        </div>
        <div>
          <h1 className="font-semibold text-sm leading-tight text-slate-100">Claude Design Builder</h1>
          <p className="text-xs text-slate-400">Global PTO Request System</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {isBuilder && (
          <div className="text-sm font-medium bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700 text-slate-300">
            Step {currentStage} of {STAGES.length}
          </div>
        )}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white hover:bg-slate-800">
              Reset Session
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset Builder Session?</AlertDialogTitle>
              <AlertDialogDescription>
                This will clear all in-memory state and return you to the Asset Registry. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  reset();
                  setActiveSection("asset-registry");
                }}
                className="bg-red-600 hover:bg-red-700"
              >
                Reset
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </header>
  );
}

function SectionWorkspace() {
  return (
    <main className="flex-1 overflow-y-auto p-6 md:p-8">
      <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        <SectionRenderer />
      </div>
    </main>
  );
}

function BuilderWorkspace() {
  const { currentStage, setCurrentStage, selectedAssets } = useBuilder();

  const typeBreakdown = selectedAssets.reduce<Record<string, number>>((acc, asset) => {
    acc[asset.type] = (acc[asset.type] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <>
      {/* Stepper */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 shrink-0 shadow-sm z-10">
        <div className="max-w-3xl mx-auto flex items-center justify-between relative">
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-slate-100 -z-10" />
          <div
            className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-blue-600 -z-10 transition-all duration-500"
            style={{ width: `${((currentStage - 1) / (STAGES.length - 1)) * 100}%` }}
          />

          {STAGES.map((stage, idx) => {
            const stepNum = idx + 1;
            const isCompleted = stepNum < currentStage;
            const isActive = stepNum === currentStage;

            return (
              <button
                key={stepNum}
                onClick={() => setCurrentStage(stepNum)}
                className="flex flex-col items-center gap-2 group outline-none"
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all shadow-sm ring-4 ring-white",
                  isCompleted ? "bg-blue-600 text-white" :
                  isActive ? "bg-white border-2 border-blue-600 text-blue-700" :
                  "bg-slate-100 border border-slate-200 text-slate-400 group-hover:border-slate-300"
                )}>
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : stepNum}
                </div>
                <span className={cn(
                  "text-xs font-medium",
                  (isActive || isCompleted) ? "text-slate-900" : "text-slate-500"
                )}>
                  {stage}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 relative">
          <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <StageRenderer />
          </div>
        </main>

        {/* Context Panel */}
        <aside className="w-80 bg-white border-l border-slate-200 flex flex-col shrink-0">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-semibold text-slate-900 mb-1">Session Context</h3>
            <p className="text-xs text-slate-500">Assets selected from the registry</p>
          </div>

          <div className="p-5 flex-1 overflow-y-auto space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Boxes className="w-4 h-4 text-blue-500" />
                <span>Total Selected</span>
              </div>
              <span className="font-mono font-medium text-slate-900">{selectedAssets.length}</span>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Layers className="w-3.5 h-3.5" /> Breakdown by Type
              </h4>
              {selectedAssets.length === 0 ? (
                <p className="text-xs text-slate-400">No assets selected yet. Pick assets in the registry to get started.</p>
              ) : (
                <div className="space-y-2">
                  {Object.entries(typeBreakdown).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">{type}</span>
                      <span className="font-mono font-medium text-slate-900">{count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-slate-100">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Quick Navigation</h4>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentStage(Math.max(1, currentStage - 1))}
                  disabled={currentStage === 1}
                  className="w-full justify-start text-xs"
                >
                  <ChevronLeft className="w-3 h-3 mr-1" /> Back
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => setCurrentStage(Math.min(STAGES.length, currentStage + 1))}
                  disabled={currentStage === STAGES.length}
                  className="w-full justify-end text-xs bg-blue-600 hover:bg-blue-700"
                >
                  Next <ChevronRight className="w-3 h-3 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
