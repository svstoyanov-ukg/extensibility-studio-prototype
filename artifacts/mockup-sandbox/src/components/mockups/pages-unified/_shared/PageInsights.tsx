import { PageRecord, InsightTrend, IssueSeverity } from "./pagesData";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Minus,
  Users,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldAlert,
} from "lucide-react";

function TrendIcon({ trend }: { trend?: InsightTrend }) {
  if (trend === "up") return <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />;
  if (trend === "down") return <TrendingDown className="w-3.5 h-3.5 text-amber-500" />;
  return <Minus className="w-3.5 h-3.5 text-slate-300" />;
}

const ISSUE_STYLE: Record<
  IssueSeverity,
  { icon: typeof Info; wrap: string; iconColor: string; title: string }
> = {
  info: {
    icon: Info,
    wrap: "border-slate-200 bg-slate-50",
    iconColor: "text-slate-500",
    title: "text-slate-800",
  },
  warn: {
    icon: AlertTriangle,
    wrap: "border-amber-200 bg-amber-50",
    iconColor: "text-amber-600",
    title: "text-amber-900",
  },
  error: {
    icon: ShieldAlert,
    wrap: "border-red-200 bg-red-50",
    iconColor: "text-red-600",
    title: "text-red-900",
  },
};

// Per-page health & insights, co-located on the page's own detail screen.
// Plain metrics only — no charts-for-charts'-sake, no analytics jargon.
export function PageInsights({ page }: { page: PageRecord }) {
  const insights = page.insights;

  // Pages that aren't live yet have nothing to measure.
  if (page.status !== "Published" || !insights) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center">
        <BarChart3 className="w-8 h-8 text-slate-300 mx-auto" />
        <p className="text-sm font-semibold text-slate-700 mt-3">
          No usage yet
        </p>
        <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
          Insights appear once this page is live. Right now it's{" "}
          <span className="font-medium">{page.status.toLowerCase()}</span>, so
          nobody outside the team can reach it.
        </p>
      </div>
    );
  }

  const healthy = insights.issues.length === 0;

  return (
    <div className="space-y-6">
      {/* Health banner */}
      <div
        className={cn(
          "rounded-xl border p-4 flex items-center gap-3",
          healthy
            ? "border-emerald-200 bg-emerald-50"
            : "border-amber-200 bg-amber-50"
        )}
      >
        {healthy ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
        ) : (
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
        )}
        <div>
          <p
            className={cn(
              "text-sm font-bold",
              healthy ? "text-emerald-900" : "text-amber-900"
            )}
          >
            {healthy ? "This page is healthy" : "A couple of things to know"}
          </p>
          <p
            className={cn(
              "text-xs",
              healthy ? "text-emerald-700" : "text-amber-700"
            )}
          >
            {healthy
              ? "Running smoothly with no errors in the last 30 days."
              : `${insights.issues.length} item${
                  insights.issues.length === 1 ? "" : "s"
                } worth a look — none are breaking the page.`}
          </p>
        </div>
      </div>

      {/* Usage metrics */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-900">How it's being used</h3>
          <span className="ml-auto text-xs text-slate-400">Last 30 days</span>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {insights.metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-lg border border-slate-200 bg-slate-50/60 p-4"
            >
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {m.label}
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
                {m.value}
              </div>
              <div className="text-xs text-slate-500 mt-0.5 leading-snug">
                {m.sub}
              </div>
              {m.delta && (
                <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <TrendIcon trend={m.trend} />
                  {m.delta}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Adoption */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-900">Who's reached it</h3>
        </div>
        <div className="mt-3 flex items-center gap-4">
          <div className="text-3xl font-bold text-[#005151] tabular-nums shrink-0">
            {insights.adoptionPct}%
          </div>
          <div className="flex-1 min-w-0">
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#005151]"
                style={{ width: `${insights.adoptionPct}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-1.5 leading-snug">
              {insights.adoptionLabel}
            </p>
          </div>
        </div>
      </div>

      {/* Errors / fails */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-900">Errors &amp; failures</h3>
          <span className="ml-auto text-xs text-slate-400">
            {insights.issues.length === 0 ? "None" : insights.issues.length}
          </span>
        </div>

        {insights.issues.length === 0 ? (
          <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-emerald-100 bg-emerald-50/70 px-4 py-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <p className="text-sm text-emerald-900">
              No errors or failed submissions in the last 30 days.
            </p>
          </div>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {insights.issues.map((issue) => {
              const s = ISSUE_STYLE[issue.severity];
              const IIcon = s.icon;
              return (
                <li
                  key={issue.id}
                  className={cn("rounded-lg border p-3.5 flex items-start gap-3", s.wrap)}
                >
                  <IIcon className={cn("w-4 h-4 mt-0.5 shrink-0", s.iconColor)} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={cn("text-sm font-semibold", s.title)}>
                        {issue.label}
                      </p>
                      <span className="text-[11px] text-slate-400">{issue.when}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {issue.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
