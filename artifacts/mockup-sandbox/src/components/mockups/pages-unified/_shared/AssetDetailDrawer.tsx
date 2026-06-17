import { useBuilder } from "./BuilderContext";
import {
  REGISTRY_ASSETS,
  plainName,
  plainBlurb,
  TYPE_PLAIN,
  assetSource,
  assetLogic,
  assetResult,
  needsConnection,
  AGENT_VS_WORKFLOW,
  LogicSpec,
  ResultPreviewSpec,
  RegistryAsset,
} from "./mockData";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Building2,
  Plug,
  Check,
  Plus,
  Trash2,
  Database,
  ShieldCheck,
  Workflow,
  Bot,
  Zap,
  ArrowRight,
  GitBranch,
  Sparkles,
  Eye,
  ChevronDown,
  CalendarDays,
  Bell,
  MapPin,
  AlertTriangle,
} from "lucide-react";

export function AssetDetailDrawer() {
  const {
    detailAssetId,
    closeDetail,
    selectedAssetIds,
    toggleAsset,
    isConnected,
    connectAsset,
  } = useBuilder();

  const asset = REGISTRY_ASSETS.find((a) => a.id === detailAssetId) ?? null;
  const open = Boolean(asset);

  return (
    <Sheet open={open} onOpenChange={(v) => !v && closeDetail()}>
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col gap-0 overflow-hidden">
        {asset && (
          <DrawerBody
            asset={asset}
            selected={selectedAssetIds.includes(asset.id)}
            connected={isConnected(asset.id)}
            onToggle={() => toggleAsset(asset.id)}
            onConnect={() => connectAsset(asset.id)}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function DrawerBody({
  asset,
  selected,
  connected,
  onToggle,
  onConnect,
}: {
  asset: RegistryAsset;
  selected: boolean;
  connected: boolean;
  onToggle: () => void;
  onConnect: () => void;
}) {
  const source = assetSource(asset);
  const logic = assetLogic(asset);
  const requiresConnection = needsConnection(asset);
  const showExplainer = asset.type === "AI Agent" || asset.type === "Workflow";

  return (
    <>
      <SheetHeader className="px-5 pt-5 pb-4 border-b border-slate-100 space-y-3 text-left">
        <div className="flex items-start gap-3">
          <TypeGlyph type={asset.type} />
          <div className="min-w-0">
            <SheetTitle className="text-lg font-bold text-slate-900 leading-tight">
              {plainName(asset)}
            </SheetTitle>
            <SheetDescription className="text-xs text-slate-500 mt-0.5">
              {TYPE_PLAIN[asset.type]} · {asset.name}
            </SheetDescription>
          </div>
        </div>

        {/* Provenance */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            From {source.product} · {source.module}
          </span>
          {requiresConnection &&
            (connected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 border border-emerald-200">
                <Check className="w-3.5 h-3.5" /> Connected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-700 border border-amber-200">
                <Plug className="w-3.5 h-3.5" /> Not connected
              </span>
            ))}
        </div>
      </SheetHeader>

      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
        {/* Plain summary */}
        <div>
          <SectionLabel>What it does</SectionLabel>
          <p className="text-sm text-slate-700 leading-relaxed">{logic.summary}</p>
        </div>

        {/* Result preview — "what you'll see on the page" */}
        <ResultPreview spec={assetResult(asset)} />

        {/* Per-type logic visualisation */}
        <LogicView logic={logic} />

        {/* Agents vs automations explainer */}
        {showExplainer && <AgentWorkflowExplainer activeType={asset.type} />}
      </div>

      {/* Footer actions */}
      <div className="border-t border-slate-100 px-5 py-4 flex items-center gap-3 shrink-0 bg-white">
        {requiresConnection && !connected && (
          <Button
            variant="outline"
            onClick={onConnect}
            className="border-[#005151]/30 text-[#005151] hover:bg-[#005151]/5"
          >
            <Plug className="w-4 h-4 mr-1.5" /> Connect
          </Button>
        )}
        <Button
          onClick={onToggle}
          className={cn(
            "flex-1",
            selected
              ? "bg-white text-red-600 border border-red-200 hover:bg-red-50"
              : "bg-[#005151] hover:bg-[#003d3d] text-white"
          )}
        >
          {selected ? (
            <>
              <Trash2 className="w-4 h-4 mr-1.5" /> Remove from page
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 mr-1.5" /> Add to page
            </>
          )}
        </Button>
      </div>
    </>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Result preview — "what you'll see on the page"                     */
/* ------------------------------------------------------------------ */

function ResultPreview({ spec }: { spec: ResultPreviewSpec }) {
  return (
    <div>
      <SectionLabel>What you'll see on the page</SectionLabel>
      {/* Faux app window so it reads as a live result, not a spec */}
      <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 border-b border-slate-200">
          <span className="w-2 h-2 rounded-full bg-slate-300" />
          <span className="w-2 h-2 rounded-full bg-slate-300" />
          <span className="w-2 h-2 rounded-full bg-slate-300" />
          <span className="ml-1.5 inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
            <Eye className="w-3 h-3" /> Preview
          </span>
        </div>
        <div className="bg-gradient-to-b from-slate-50 to-white p-4">
          <ResultBody spec={spec} />
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-2 leading-relaxed">{spec.caption}</p>
    </div>
  );
}

function ResultBody({ spec }: { spec: ResultPreviewSpec }) {
  if (spec.kind === "form") {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="text-sm font-semibold text-slate-900 mb-3">{spec.title}</div>
        <div className="space-y-2.5">
          {spec.fields.map((f, i) => (
            <div key={i}>
              <div className="text-[11px] font-medium text-slate-500 mb-1">{f.label}</div>
              <div className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm text-slate-700">
                <span className="truncate">{f.value}</span>
                {f.control === "select" && (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                )}
                {f.control === "date" && (
                  <CalendarDays className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                )}
              </div>
            </div>
          ))}
        </div>
        {spec.submit && (
          <div className="mt-3 rounded-md bg-[#005151] px-3 py-1.5 text-center text-xs font-semibold text-white">
            {spec.submit}
          </div>
        )}
      </div>
    );
  }

  if (spec.kind === "stat") {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="text-sm font-semibold text-slate-900 mb-3">{spec.title}</div>
        <div className="grid grid-cols-3 gap-2">
          {spec.stats.map((s, i) => (
            <div
              key={i}
              className="rounded-md border border-slate-100 bg-slate-50 px-2 py-2 text-center"
            >
              <div className="text-lg font-bold text-[#005151] leading-none">{s.value}</div>
              {s.hint && (
                <div className="text-[10px] text-slate-400 mt-0.5">{s.hint}</div>
              )}
              <div className="text-[11px] font-medium text-slate-600 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (spec.kind === "alert") {
    const tone = {
      error: { box: "border-red-200 bg-red-50", icon: "text-red-500", title: "text-red-800", body: "text-red-700" },
      success: { box: "border-emerald-200 bg-emerald-50", icon: "text-emerald-500", title: "text-emerald-800", body: "text-emerald-700" },
      info: { box: "border-sky-200 bg-sky-50", icon: "text-sky-500", title: "text-sky-800", body: "text-sky-700" },
    }[spec.tone];
    const Icon = spec.tone === "success" ? Check : spec.tone === "info" ? Sparkles : AlertTriangle;
    return (
      <div className={cn("flex items-start gap-2.5 rounded-lg border p-3 shadow-sm", tone.box)}>
        <Icon className={cn("w-4 h-4 mt-0.5 shrink-0", tone.icon)} />
        <div className="min-w-0">
          <div className={cn("text-sm font-semibold leading-tight", tone.title)}>{spec.title}</div>
          <div className={cn("text-xs mt-0.5 leading-relaxed", tone.body)}>{spec.body}</div>
        </div>
      </div>
    );
  }

  if (spec.kind === "timeline") {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="text-sm font-semibold text-slate-900 mb-3">{spec.title}</div>
        <div className="flex items-center">
          {spec.steps.map((step, i) => (
            <div key={i} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1.5">
                <span
                  className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold",
                    step.state === "done"
                      ? "bg-[#005151] text-white"
                      : step.state === "current"
                      ? "bg-[#005151]/10 text-[#005151] ring-2 ring-[#005151]/30"
                      : "bg-slate-100 text-slate-400 border border-slate-200"
                  )}
                >
                  {step.state === "done" ? <Check className="w-3.5 h-3.5" /> : i + 1}
                </span>
                <span
                  className={cn(
                    "text-[10px] font-medium text-center leading-tight whitespace-nowrap",
                    step.state === "todo" ? "text-slate-400" : "text-slate-700"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {i < spec.steps.length - 1 && (
                <div
                  className={cn(
                    "h-px flex-1 mx-1 -mt-4",
                    step.state === "done" ? "bg-[#005151]" : "bg-slate-200"
                  )}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (spec.kind === "identity") {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="text-sm font-semibold text-slate-900 mb-3">{spec.title}</div>
        <div className="space-y-2">
          {spec.people.map((p, i) => (
            <div key={i} className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#005151]/10 flex items-center justify-center text-xs font-semibold text-[#005151] shrink-0">
                {p.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-slate-800 leading-tight truncate">{p.name}</div>
                <div className="text-[11px] text-slate-500 leading-tight truncate">{p.role}</div>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 shrink-0">
                <MapPin className="w-3 h-3" /> {p.meta}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // notice
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 mb-2">
        <Bell className="w-3.5 h-3.5" /> {spec.channel}
      </div>
      <div className="text-sm font-semibold text-slate-900 leading-tight">{spec.title}</div>
      <div className="text-xs text-slate-600 mt-1 leading-relaxed">{spec.body}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Per-type logic visualisation                                       */
/* ------------------------------------------------------------------ */

function LogicView({ logic }: { logic: LogicSpec }) {
  if (logic.kind === "workflow") {
    return (
      <div>
        <SectionLabel>How it runs, step by step</SectionLabel>
        <ol className="relative space-y-3 pl-1">
          {logic.steps.map((step, i) => (
            <li key={i} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className="w-6 h-6 rounded-full bg-[#005151] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                {i < logic.steps.length - 1 && (
                  <span className="w-px flex-1 bg-slate-200 my-1" />
                )}
              </div>
              <div className="pb-1">
                <div className="text-sm font-semibold text-slate-800 leading-tight">
                  {step.title}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{step.detail}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (logic.kind === "rule") {
    return (
      <div>
        <SectionLabel>The rules it enforces</SectionLabel>
        <div className="space-y-2">
          {logic.conditions.map((c, i) => (
            <div
              key={i}
              className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-amber-600">
                When
              </div>
              <div className="text-sm text-slate-700 mt-0.5">{c.when}</div>
              <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-600">
                <ArrowRight className="w-3.5 h-3.5 text-[#005151]" />
                <span className="font-medium text-slate-800">{c.then}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (logic.kind === "agent") {
    return (
      <div>
        <SectionLabel>What this assistant can do</SectionLabel>
        <ul className="space-y-2">
          {logic.capabilities.map((cap, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
              <Sparkles className="w-4 h-4 text-[#005151] mt-0.5 shrink-0" />
              {cap}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (logic.kind === "data") {
    return (
      <div>
        <SectionLabel>What it keeps track of</SectionLabel>
        <div className="rounded-lg border border-slate-200 overflow-hidden">
          {logic.fields.map((f, i) => (
            <div
              key={i}
              className={cn(
                "flex items-start justify-between gap-3 px-3 py-2 text-sm",
                i > 0 && "border-t border-slate-100"
              )}
            >
              <span className="font-medium text-slate-800 shrink-0">{f.name}</span>
              <span className="text-xs text-slate-500 text-right">{f.desc}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (logic.kind === "connection") {
    return (
      <div>
        <SectionLabel>What it brings in</SectionLabel>
        <ul className="space-y-2">
          {logic.provides.map((p, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
              <Plug className="w-4 h-4 text-[#005151] mt-0.5 shrink-0" />
              {p}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // event
  return (
    <div>
      <SectionLabel>When it fires</SectionLabel>
      <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 space-y-2">
        <div className="flex items-center gap-1.5 text-sm text-slate-700">
          <Zap className="w-4 h-4 text-amber-500" /> {logic.triggersWhen}
        </div>
        {logic.then.map((t, i) => (
          <div key={i} className="flex items-center gap-1.5 text-xs text-slate-600 pl-5">
            <ArrowRight className="w-3.5 h-3.5 text-[#005151]" /> {t}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Agents vs automations explainer                                    */
/* ------------------------------------------------------------------ */

function AgentWorkflowExplainer({ activeType }: { activeType: RegistryAsset["type"] }) {
  const isAgent = activeType === "AI Agent";
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <p className="text-xs font-semibold text-slate-700 mb-3">
        Automation or AI assistant — what's the difference?
      </p>
      <div className="grid grid-cols-1 gap-2.5">
        <ExplainerCard
          icon={Workflow}
          title={AGENT_VS_WORKFLOW.workflow.title}
          body={AGENT_VS_WORKFLOW.workflow.body}
          active={!isAgent}
        />
        <ExplainerCard
          icon={Bot}
          title={AGENT_VS_WORKFLOW.agent.title}
          body={AGENT_VS_WORKFLOW.agent.body}
          active={isAgent}
        />
      </div>
    </div>
  );
}

function ExplainerCard({
  icon: Icon,
  title,
  body,
  active,
}: {
  icon: typeof Workflow;
  title: string;
  body: string;
  active: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border p-3 bg-white transition-colors",
        active ? "border-[#005151]/40 ring-1 ring-[#005151]/15" : "border-slate-200"
      )}
    >
      <div className="flex items-center gap-2">
        <Icon className={cn("w-4 h-4", active ? "text-[#005151]" : "text-slate-400")} />
        <span className="text-sm font-semibold text-slate-800">{title}</span>
        {active && (
          <Badge className="ml-auto bg-[#005151]/10 text-[#005151] hover:bg-[#005151]/10 border-0 text-[10px] px-1.5 py-0">
            This one
          </Badge>
        )}
      </div>
      <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{body}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Type glyph                                                          */
/* ------------------------------------------------------------------ */

const TYPE_GLYPH: Record<string, typeof Database> = {
  Trigger: Zap,
  Action: Zap,
  Rule: ShieldCheck,
  "Data Model": Database,
  API: Plug,
  Workflow: Workflow,
  "AI Agent": Bot,
  "MCP Server": GitBranch,
};

function TypeGlyph({ type }: { type: RegistryAsset["type"] }) {
  const Icon = TYPE_GLYPH[type] ?? Plug;
  return (
    <div className="w-10 h-10 rounded-lg bg-[#005151]/10 flex items-center justify-center shrink-0">
      <Icon className="w-5 h-5 text-[#005151]" />
    </div>
  );
}
