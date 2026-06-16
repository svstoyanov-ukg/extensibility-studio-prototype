import { useBuilder } from "./BuilderContext";
import {
  REGISTRY_ASSETS,
  plainName,
  plainBlurb,
  TYPE_PLAIN,
  assetSource,
  assetLogic,
  needsConnection,
  AGENT_VS_WORKFLOW,
  LogicSpec,
  RegistryAsset,
} from "./mockData";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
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
            <p className="text-xs text-slate-500 mt-0.5">
              {TYPE_PLAIN[asset.type]} · {asset.name}
            </p>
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
