import { useBuilder } from "./BuilderContext";
import { useNavigation } from "./NavigationContext";
import { Sidebar } from "./Sidebar";
import { StageRenderer } from "./stages/StageRenderer";
import { SectionRenderer } from "./sections/SectionRenderer";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";

const STAGES = ["Registry", "Build", "Test"];

export function Shell() {
  const { builderOpen } = useBuilder();

  return (
    <div className="h-screen overflow-hidden bg-slate-50 flex font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header builderOpen={builderOpen} />
        {builderOpen ? <BuilderWorkspace /> : <SectionWorkspace />}
      </div>
    </div>
  );
}

function Header({ builderOpen }: { builderOpen: boolean }) {
  const { currentStage, reset, closeBuilder } = useBuilder();
  const { setActiveSection } = useNavigation();

  return (
    <header className="h-16 bg-gradient-to-r from-[#003d3d] to-[#005151] text-white flex items-center justify-between px-6 shrink-0 border-b border-[#003d3d] z-10 sticky top-0">
      <div className="flex items-center gap-4">
        <div className="w-8 h-8 bg-[#E5FF1E] rounded flex items-center justify-center text-[#0F2E2E] font-bold shadow-sm">
          CB
        </div>
        <div>
          <h1 className="font-semibold text-sm leading-tight text-white">Claude Design Builder</h1>
          <p className="text-xs text-white/60">Global PTO Request System</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {builderOpen && (
          <div className="text-sm font-medium bg-white/10 px-3 py-1.5 rounded-full border border-white/20 text-white/90">
            Step {currentStage} of {STAGES.length}
          </div>
        )}
        {builderOpen && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-white/70 hover:text-white hover:bg-white/10">
                <X className="w-4 h-4 mr-1.5" /> Exit Builder
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Exit the page builder?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will discard the in-progress page and return you to Pages. This action cannot be undone.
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
                  className="bg-red-600 hover:bg-red-700"
                >
                  Exit
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </header>
  );
}

function SectionWorkspace() {
  const { activeSection } = useNavigation();

  return (
    <main className="flex-1 overflow-y-auto p-6 md:p-8">
      <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        {activeSection === "asset-registry" ? <StageRenderer registryOnly /> : <SectionRenderer />}
      </div>
    </main>
  );
}

function BuilderWorkspace() {
  const { currentStage, setCurrentStage } = useBuilder();

  return (
    <>
      {/* Stepper */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 shrink-0 shadow-sm z-10">
        <div className="max-w-3xl mx-auto flex items-center justify-between relative">
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-slate-100 -z-10" />
          <div
            className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-[#005151] -z-10 transition-all duration-500"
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
                  isCompleted ? "bg-[#005151] text-white" :
                  isActive ? "bg-white border-2 border-[#005151] text-[#005151]" :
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
      <div className="flex-1 flex overflow-hidden min-h-0">
        {currentStage === 2 ? (
          <div className="flex-1 min-h-0">
            <StageRenderer />
          </div>
        ) : (
          <main className="flex-1 overflow-y-auto p-6 md:p-8 relative">
            <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
              <StageRenderer />
            </div>
          </main>
        )}
      </div>
    </>
  );
}
