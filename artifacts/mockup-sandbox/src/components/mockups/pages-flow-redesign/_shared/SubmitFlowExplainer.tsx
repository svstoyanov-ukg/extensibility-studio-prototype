import { useState } from "react";
import { SubmitFlow } from "./pagesData";
import { cn } from "@/lib/utils";
import { Term } from "./InfoTip";
import {
  ArrowDownToLine,
  ChevronDown,
  Database,
  Eye,
  CornerDownRight,
} from "lucide-react";

// "What happens on submit" — co-located with the form's action so people see,
// before they press the button, exactly where their data goes and what it does.
export function SubmitFlowExplainer({
  flow,
  className,
  defaultOpen = true,
}: {
  flow: SubmitFlow;
  className?: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={cn(
        "rounded-xl border border-[#005151]/15 bg-[#005151]/[0.04] overflow-hidden",
        className
      )}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[#005151]/[0.03] transition-colors"
      >
        <span className="w-8 h-8 rounded-lg bg-[#005151] flex items-center justify-center shrink-0">
          <ArrowDownToLine className="w-4 h-4 text-[#E5FF1E]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-slate-900">
            What happens when someone presses “{flow.actionLabel}”
          </span>
          <span className="block text-xs text-slate-500 truncate">
            Goes to {flow.destination}
            {flow.writeBack ? " · writes back a real record" : ""}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-slate-400 shrink-0 transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="px-4 pb-4 pt-1 animate-in fade-in slide-in-from-top-1 duration-200">
          {/* Destination + write-back */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                <Database className="w-3.5 h-3.5" /> Goes to
              </div>
              <p className="text-sm font-semibold text-slate-800 mt-1">
                {flow.destination}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                <CornerDownRight className="w-3.5 h-3.5" />
                <span className="inline-flex items-center gap-0.5">
                  <Term id="writeback">Write-back</Term>
                </span>
              </div>
              <p className="text-sm text-slate-700 mt-1 leading-snug">
                {flow.writeBack ? flow.writeBackLabel : "Nothing is written back — this page only displays information."}
              </p>
            </div>
          </div>

          {/* Step-by-step */}
          <ol className="mt-3 relative">
            {flow.steps.map((step, i) => (
              <li key={step.title} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="w-6 h-6 rounded-full bg-[#005151] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  {i < flow.steps.length - 1 && (
                    <span className="w-px flex-1 bg-[#005151]/20 my-1" />
                  )}
                </div>
                <div className="pb-3 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 leading-snug">
                    {step.title}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          {/* Where results land */}
          <div className="flex items-start gap-2 rounded-lg bg-white border border-slate-200 px-3.5 py-2.5">
            <Eye className="w-4 h-4 text-[#005151] mt-0.5 shrink-0" />
            <p className="text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold text-slate-800">Where to see results: </span>
              {flow.resultsLocation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
