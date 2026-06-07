import { useBuilder } from "./BuilderContext";
import { MOCK_DATA } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { CheckCircle2, ChevronLeft, ChevronRight, LayoutTemplate, Box, Database, Workflow, FileCode2 } from "lucide-react";
import { cn } from "@/lib/utils";

const STAGES = ["Assess", "Prompt", "Generate", "Map", "Refine", "Test"];

export function Shell({ children }: { children: React.ReactNode }) {
  const { currentStage, setCurrentStage, reset } = useBuilder();

  const totalArtifacts = 
    MOCK_DATA.stage1.faasFunction.length + 
    MOCK_DATA.stage1.rulesEngine.length + 
    MOCK_DATA.stage1.dataExtensions.length + 
    MOCK_DATA.stage1.workflows.length;
    
  const rolesDefined = MOCK_DATA.stage3.roles.length;
  
  const componentsDefined = MOCK_DATA.stage3.roles.reduce((acc, role) => {
    return acc + role.sections.reduce((sAcc, section) => sAcc + section.children.length, 0);
  }, 0);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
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
          <div className="text-sm font-medium bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700 text-slate-300">
            Stage {currentStage} of 6
          </div>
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
                  This will clear all in-memory state and return you to Stage 1. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={reset} className="bg-red-600 hover:bg-red-700">Reset</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </header>

      {/* Stepper */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 shrink-0 shadow-sm z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between relative">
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
            {children}
          </div>
        </main>

        {/* Context Panel */}
        <aside className="w-80 bg-white border-l border-slate-200 flex flex-col shrink-0">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-semibold text-slate-900 mb-1">Session Context</h3>
            <p className="text-xs text-slate-500">Live metrics from parsed artifacts</p>
          </div>
          
          <div className="p-5 flex-1 overflow-y-auto space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Database className="w-4 h-4 text-blue-500" />
                  <span>Total Artifacts</span>
                </div>
                <span className="font-mono font-medium text-slate-900">{totalArtifacts}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <LayoutTemplate className="w-4 h-4 text-indigo-500" />
                  <span>Roles Defined</span>
                </div>
                <span className="font-mono font-medium text-slate-900">{rolesDefined}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Box className="w-4 h-4 text-emerald-500" />
                  <span>Components</span>
                </div>
                <span className="font-mono font-medium text-slate-900">{componentsDefined}</span>
              </div>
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
                  onClick={() => setCurrentStage(Math.min(6, currentStage + 1))}
                  disabled={currentStage === 6}
                  className="w-full justify-end text-xs bg-blue-600 hover:bg-blue-700"
                >
                  Next <ChevronRight className="w-3 h-3 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
