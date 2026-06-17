import { useState } from "react";
import { useBuilder, BuildMode } from "./BuilderContext";
import { StageRegistry } from "./StageRegistry";
import {
  REGISTRY_ASSETS,
  BLOCK_GROUPS,
  BlockGroupKind,
  PLAIN_LABELS,
  GOAL_EXAMPLES,
  RegistryAsset,
  assetSource,
  needsConnection,
} from "./mockData";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Sparkles,
  Database,
  ShieldCheck,
  Plug,
  Workflow,
  ChevronDown,
  Library,
  Check,
  Eye,
  Building2,
  Blocks,
  Wrench,
  Trash2,
} from "lucide-react";

import { ConflictBanner } from "./ConflictBanner";

const GROUP_ICONS: Record<BlockGroupKind, typeof Database> = {
  data: Database,
  rules: ShieldCheck,
  connect: Plug,
  automate: Workflow,
};

const byId = (id: string) => REGISTRY_ASSETS.find((a) => a.id === id);

export function StageSetup() {
  const { buildMode, setBuildMode, goalSeeded } = useBuilder();
  // Default state shows only the chooser (chat + 2 options). The heavier body
  // — recommended blocks and the full library — expands once the user picks a
  // path, so step 1 no longer dumps everything at once. When the builder was
  // opened from the main page's chat composer (a goal was carried in), expand
  // straight away so the maker lands on the recommended blocks for their idea.
  const [expanded, setExpanded] = useState(goalSeeded);

  const choose = (mode: BuildMode) => {
    setBuildMode(mode);
    setExpanded(true);
  };

  return (
    <div className="space-y-8">
      {/* Heading */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Let's build your page
        </h2>
        <p className="text-slate-500 mt-1">
          Pick how you want to start. You can change anything — and switch
          approaches — at any point.
        </p>
      </div>

      {/* How do you want to build? */}
      <ModeChooser
        expanded={expanded}
        onChoose={choose}
        onCollapse={() => setExpanded(false)}
      />

      {/* Mode-specific body — only after the user picks a path */}
      {expanded && (
        <div className="space-y-8 animate-in fade-in slide-in-from-top-2 duration-300">
          {/* Conflict warnings (only render when the selection clashes) */}
          <ConflictBanner />

          {buildMode === "describe" && <DescribeBody />}
          {buildMode === "blocks" && <BlocksBody />}
          {buildMode === "scratch" && <ScratchBody />}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Entry: choose how to build                                          */
/* ------------------------------------------------------------------ */

function ModeChooser({
  expanded,
  onChoose,
  onCollapse,
}: {
  expanded: boolean;
  onChoose: (mode: BuildMode) => void;
  onCollapse: () => void;
}) {
  const { buildMode } = useBuilder();

  // A card only reads as "selected" while its body is expanded. Clicking an
  // already-active card collapses it, hiding the content below.
  const describeActive = expanded && buildMode === "describe";
  const blocksActive = expanded && buildMode === "blocks";
  const scratchActive = expanded && buildMode === "scratch";

  return (
    <div className="space-y-3">
      {/* Describe — the default, primary path */}
      <DescribeCard
        active={describeActive}
        onActivate={() => onChoose("describe")}
      />

      {/* Two alternative paths */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <ModeCard
          active={blocksActive}
          onClick={() => (blocksActive ? onCollapse() : onChoose("blocks"))}
          icon={Blocks}
          title="Pick building blocks"
          desc="Start from recommended blocks, then browse the full library."
        />
        <ModeCard
          active={scratchActive}
          onClick={() => (scratchActive ? onCollapse() : onChoose("scratch"))}
          icon={Wrench}
          title="Build it myself"
          desc="Start from a blank page and add exactly what you want."
        />
      </div>

      {/* Quiet hint shown only before anything is expanded */}
      {!expanded && (
        <p className="text-xs text-slate-400 pt-1">
          Choose an option above to see your building blocks.
        </p>
      )}
    </div>
  );
}

function DescribeCard({
  active,
  onActivate,
}: {
  active: boolean;
  onActivate: () => void;
}) {
  const { goal, setGoal, setCurrentStage } = useBuilder();
  return (
    <div
      onClick={onActivate}
      className={cn(
        "bg-white border rounded-xl shadow-sm overflow-hidden transition-all cursor-text",
        active
          ? "border-[#005151] ring-2 ring-[#005151]/15"
          : "border-slate-200 hover:border-slate-300"
      )}
    >
      <div className="flex items-center justify-between gap-2 px-5 pt-4">
        <span className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-[#005151] flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-[#E5FF1E]" />
          </div>
          <label htmlFor="goal" className="text-sm font-semibold text-slate-900">
            Describe it — and we'll build it for you
          </label>
        </span>
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#005151] bg-[#005151]/8 px-2 py-0.5 rounded-full shrink-0">
          Default
        </span>
      </div>
      <Textarea
        id="goal"
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
        onFocus={onActivate}
        rows={2}
        className="border-0 shadow-none focus-visible:ring-0 text-base px-5 py-3 resize-none"
        placeholder="Describe the page you have in mind…"
      />
      <div className="flex flex-wrap items-end justify-between gap-3 px-5 pb-4">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="text-xs text-slate-400">Try:</span>
          {GOAL_EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={(e) => {
                e.stopPropagation();
                setGoal(ex);
                onActivate();
              }}
              className={cn(
                "text-xs px-2.5 py-1 rounded-full border transition-colors",
                goal === ex
                  ? "border-[#005151] bg-[#005151]/8 text-[#005151]"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              )}
            >
              {ex}
            </button>
          ))}
        </div>
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onActivate();
            setCurrentStage(2);
          }}
          disabled={!goal.trim()}
          className="shrink-0 bg-[#005151] hover:bg-[#003d3d] disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4 mr-1.5" /> Build it for me
        </Button>
      </div>
    </div>
  );
}

function ModeCard({
  active,
  onClick,
  icon: Icon,
  title,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Blocks;
  title: string;
  desc: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "text-left rounded-xl border bg-white shadow-sm p-4 transition-all flex items-start gap-3",
        active
          ? "border-[#005151] ring-2 ring-[#005151]/15"
          : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
      )}
    >
      <div
        className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors",
          active ? "bg-[#005151] text-white" : "bg-[#005151]/10 text-[#005151]"
        )}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-900">{title}</span>
          {active && <Check className="w-4 h-4 text-[#005151] shrink-0" />}
        </div>
        <p className="text-xs text-slate-500 mt-0.5 leading-snug">{desc}</p>
      </div>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Mode bodies                                                         */
/* ------------------------------------------------------------------ */

function DescribeBody() {
  return (
    <>
      <RecommendedBlocks />
      <AdvancedLibrary />
    </>
  );
}

function BlocksBody() {
  return (
    <>
      <RecommendedBlocks />
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
        <StageRegistry showContinue={false} />
      </div>
    </>
  );
}

function ScratchBody() {
  const { selectedAssetIds, clearSelectedAssets } = useBuilder();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <p className="text-sm text-slate-600">
          Blank page — add exactly the blocks you want from the library below.{" "}
          <span className="font-medium text-slate-900">
            {selectedAssetIds.length} added
          </span>{" "}
          so far.
        </p>
        {selectedAssetIds.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearSelectedAssets}
            className="text-slate-600 shrink-0"
          >
            <Trash2 className="w-4 h-4 mr-1.5" /> Clear all
          </Button>
        )}
      </div>
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
        <StageRegistry showContinue={false} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Recommended blocks (shared by describe + blocks)                    */
/* ------------------------------------------------------------------ */

function RecommendedBlocks() {
  const { selectedAssetIds } = useBuilder();
  const recommendedIds = BLOCK_GROUPS.flatMap((g) => g.assetIds);
  const recommendedCount = recommendedIds.filter((id) =>
    selectedAssetIds.includes(id)
  ).length;

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Recommended building blocks
          </h3>
          <p className="text-sm text-slate-500">
            Based on your goal. Toggle anything off you don't need.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#005151] bg-[#005151]/8 px-3 py-1.5 rounded-full shrink-0">
          <Check className="w-4 h-4" />
          {recommendedCount} of {recommendedIds.length} added
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {BLOCK_GROUPS.map((group) => {
          const Icon = GROUP_ICONS[group.kind];
          return (
            <div
              key={group.kind}
              className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
            >
              <div className="flex items-start gap-3 px-4 py-3 border-b border-slate-100 bg-slate-50/60">
                <div className="w-8 h-8 rounded-lg bg-[#005151]/10 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#005151]" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900 leading-tight">
                    {group.title}
                  </div>
                  <div className="text-xs text-slate-500 leading-tight">
                    {group.subtitle}
                  </div>
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {group.assetIds.map((id) => {
                  const asset = byId(id);
                  if (!asset) return null;
                  return <BlockRow key={id} asset={asset} />;
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AdvancedLibrary() {
  const { selectedAssetIds } = useBuilder();
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const recommendedIds = BLOCK_GROUPS.flatMap((g) => g.assetIds);
  const extraSelected = selectedAssetIds.filter(
    (id) => !recommendedIds.includes(id)
  );

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <button
        onClick={() => setAdvancedOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
      >
        <span className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
            <Library className="w-4 h-4 text-slate-500" />
          </div>
          <span>
            <span className="block text-sm font-semibold text-slate-900">
              Add more from the full library
            </span>
            <span className="block text-xs text-slate-500">
              Browse every connection, rule, and automation available to you
              {extraSelected.length > 0 && ` · ${extraSelected.length} added`}
            </span>
          </span>
        </span>
        <ChevronDown
          className={cn(
            "w-5 h-5 text-slate-400 transition-transform shrink-0",
            advancedOpen && "rotate-180"
          )}
        />
      </button>
      {advancedOpen && (
        <div className="border-t border-slate-100 p-5 bg-slate-50/40 animate-in fade-in slide-in-from-top-2 duration-300">
          <StageRegistry showContinue={false} />
        </div>
      )}
    </div>
  );
}

function BlockRow({ asset }: { asset: RegistryAsset }) {
  const { selectedAssetIds, toggleAsset, openDetail, isConnected, connectAsset } =
    useBuilder();
  const selected = selectedAssetIds.includes(asset.id);
  const plain = PLAIN_LABELS[asset.id];
  const source = assetSource(asset);
  const requiresConnection = needsConnection(asset);
  const connected = isConnected(asset.id);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => toggleAsset(asset.id)}
      onKeyDown={(e) => {
        // Only handle keys that land on the row itself, so keyboard
        // activation of the inner controls doesn't toggle twice.
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleAsset(asset.id);
        }
      }}
      className={cn(
        "w-full flex items-start gap-3 px-4 py-3 text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#005151]/40",
        selected ? "bg-[#005151]/[0.04]" : "hover:bg-slate-50"
      )}
    >
      <Checkbox
        checked={selected}
        onCheckedChange={() => toggleAsset(asset.id)}
        onClick={(e) => e.stopPropagation()}
        className="mt-0.5"
      />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-slate-900 leading-tight">
          {plain?.plain ?? asset.name}
        </div>
        <div className="text-xs text-slate-500 leading-snug mt-0.5">
          {plain?.blurb ?? asset.description}
        </div>
        {/* Provenance + connection */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
            <Building2 className="w-3 h-3" />
            {source.product} · {source.module}
          </span>
          {requiresConnection &&
            (connected ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                <Check className="w-3 h-3" /> Connected
              </span>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  connectAsset(asset.id);
                }}
                className="h-6 px-2 text-[11px] border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
              >
                <Plug className="w-3 h-3 mr-1" /> Connect
              </Button>
            ))}
        </div>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          openDetail(asset.id);
        }}
        className="shrink-0 inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-500 hover:text-[#005151] hover:border-[#005151]/30 hover:bg-[#005151]/5 transition-colors mt-0.5"
        aria-label={`Preview ${plain?.plain ?? asset.name}`}
      >
        <Eye className="w-3.5 h-3.5" /> Preview
      </button>
    </div>
  );
}
