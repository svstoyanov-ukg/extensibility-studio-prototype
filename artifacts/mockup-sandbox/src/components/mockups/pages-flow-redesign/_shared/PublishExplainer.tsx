import { useState } from "react";
import { PUBLISH_MODEL } from "./pagesData";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Cloud,
  Check,
  ChevronDown,
  GitBranch,
  Copy,
  ShieldCheck,
  RotateCcw,
  Sparkles,
} from "lucide-react";

const POINT_ICONS = [Cloud, ShieldCheck, RotateCcw];

// Plain-language publish model. Default story: "the platform publishes for you."
// Raw git lives behind a collapsed "Advanced: connect a repository" disclosure.
export function PublishExplainer({ className }: { className?: string }) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyRepo = () => {
    navigator.clipboard?.writeText(PUBLISH_MODEL.advanced.repoUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div
      className={cn(
        "rounded-xl border border-[#005151]/15 bg-[#005151]/[0.04] p-5",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#005151] flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5 text-[#E5FF1E]" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-900">{PUBLISH_MODEL.headline}</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Here's exactly how your page reaches the people who use it.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {PUBLISH_MODEL.points.map((point, i) => {
          const Icon = POINT_ICONS[i] ?? Cloud;
          return (
            <div
              key={point.title}
              className="rounded-lg border border-slate-200 bg-white p-3.5"
            >
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4 text-[#005151]" />
                <span className="text-sm font-semibold text-slate-800 leading-tight">
                  {point.title}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                {point.body}
              </p>
            </div>
          );
        })}
      </div>

      {/* Advanced: connect a repository (collapsed by default) */}
      <div className="mt-4 rounded-lg border border-slate-200 bg-white overflow-hidden">
        <button
          onClick={() => setAdvancedOpen((o) => !o)}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors"
        >
          <span className="flex items-center gap-2 min-w-0">
            <GitBranch className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="text-sm font-medium text-slate-700 truncate">
              {PUBLISH_MODEL.advanced.title}
            </span>
            <span className="hidden sm:inline text-[10px] font-semibold uppercase tracking-wide text-slate-400 bg-slate-100 rounded px-1.5 py-0.5 shrink-0">
              Optional
            </span>
          </span>
          <ChevronDown
            className={cn(
              "w-4 h-4 text-slate-400 shrink-0 transition-transform",
              advancedOpen && "rotate-180"
            )}
          />
        </button>
        {advancedOpen && (
          <div className="px-4 pb-4 pt-1 border-t border-slate-100 space-y-3 animate-in fade-in slide-in-from-top-1 duration-200">
            <p className="text-xs text-slate-500 leading-relaxed">
              {PUBLISH_MODEL.advanced.body}
            </p>
            <div>
              <div className="text-[11px] font-semibold text-slate-500 uppercase mb-1.5">
                Repository URL
              </div>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded px-3 py-2 font-mono truncate">
                  {PUBLISH_MODEL.advanced.repoUrl}
                </code>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={copyRepo}
                  className="shrink-0 h-9 w-9"
                  aria-label="Copy repository URL"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <GitBranch className="w-3.5 h-3.5 text-slate-400" />
              <span>Publishes from branch</span>
              <code className="text-slate-700 bg-slate-100 px-2 py-0.5 rounded font-mono text-[11px]">
                {PUBLISH_MODEL.advanced.branch}
              </code>
            </div>
            <Button
              variant="outline"
              className="border-[#005151]/30 text-[#005151] hover:bg-[#005151]/5"
            >
              <GitBranch className="w-4 h-4 mr-1.5" /> Connect a repository
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
