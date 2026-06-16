import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { HelpCircle } from "lucide-react";
import { glossaryById } from "./glossaryData";
import { useLearning } from "./LearningContext";

// A small "what's this?" affordance next to a jargon word. Hover shows the
// one-line plain definition; clicking opens the full glossary at that term.
export function InfoTip({
  term,
  className,
  label,
}: {
  term: string; // glossary id, e.g. "trigger"
  className?: string;
  label?: string; // optional aria label override
}) {
  const { openGlossary } = useLearning();
  const entry = glossaryById(term);
  if (!entry) return null;

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openGlossary(term);
            }}
            aria-label={label ?? `What is ${entry.term}?`}
            className={cn(
              "inline-flex items-center justify-center text-slate-400 hover:text-[#005151] transition-colors align-middle",
              className
            )}
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-[260px] bg-[#0F2E2E] text-white border-[#0F2E2E]">
          <p className="text-xs font-semibold mb-0.5">{entry.term}</p>
          <p className="text-xs text-white/80 leading-relaxed">{entry.short}</p>
          <p className="text-[10px] text-[#E5FF1E]/90 mt-1.5 font-medium">
            Click to learn more
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// A jargon word rendered with an inline InfoTip after it. Keeps usage tidy:
//   <Term id="trigger">trigger</Term>
export function Term({
  id,
  children,
  className,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-0.5 whitespace-nowrap", className)}>
      <span className="underline decoration-dotted decoration-slate-300 underline-offset-2">
        {children}
      </span>
      <InfoTip term={id} />
    </span>
  );
}
