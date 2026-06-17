import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Sparkles,
  Check,
  ArrowRight,
  Compass,
  GitBranch,
  Eye,
} from "lucide-react";
import { ONBOARDING } from "./glossaryData";
import { useLearning } from "./LearningContext";

const STEP_ICONS = [Compass, GitBranch, Eye];

// First-run welcome: what this is, the value, and the safe page lifecycle.
// Skippable, and re-openable from Help in the header.
export function OnboardingDialog() {
  const { onboardingOpen, closeOnboarding } = useLearning();
  const [step, setStep] = useState(0);

  const total = ONBOARDING.steps.length;
  const current = ONBOARDING.steps[step];
  const Icon = STEP_ICONS[step] ?? Sparkles;
  const isLast = step === total - 1;

  const close = () => {
    closeOnboarding();
    // Reset for the next time it's opened from Help.
    setTimeout(() => setStep(0), 200);
  };

  return (
    <Dialog open={onboardingOpen} onOpenChange={(v) => !v && close()}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden gap-0">
        <DialogTitle className="sr-only">{current.title}</DialogTitle>
        <DialogDescription className="sr-only">{current.body}</DialogDescription>
        {/* Branded header band */}
        <div className="bg-gradient-to-br from-[#003d3d] to-[#005151] px-6 pt-6 pb-5 text-white">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#E5FF1E]">
            <Sparkles className="w-3.5 h-3.5" />
            {ONBOARDING.eyebrow}
          </div>
          <div className="mt-4 flex items-start gap-3">
            <span className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <Icon className="w-6 h-6 text-[#E5FF1E]" />
            </span>
            <h2 className="text-xl font-bold leading-snug pt-0.5">
              {current.title}
            </h2>
          </div>
        </div>

        <div className="px-6 py-5">
          <p className="text-sm text-slate-600 leading-relaxed">{current.body}</p>

          {current.bullets && (
            <ul className="mt-4 space-y-2.5">
              {current.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#005151]/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-[#005151]" />
                  </span>
                  <span className="text-sm text-slate-700 leading-relaxed">{b}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer: progress dots + actions */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            {ONBOARDING.steps.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === step ? "w-5 bg-[#005151]" : "w-1.5 bg-slate-200"
                )}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {!isLast && (
              <Button variant="ghost" onClick={close} className="text-slate-500">
                Skip
              </Button>
            )}
            <Button
              onClick={() => (isLast ? close() : setStep((s) => s + 1))}
              className="bg-[#005151] hover:bg-[#003d3d] text-white"
            >
              {isLast ? (
                <>
                  <Check className="w-4 h-4 mr-1.5" /> Start building
                </>
              ) : (
                <>
                  Next <ArrowRight className="w-4 h-4 ml-1.5" />
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
