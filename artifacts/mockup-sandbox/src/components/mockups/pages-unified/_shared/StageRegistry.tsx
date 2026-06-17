import { useMemo, useState } from "react";
import { useBuilder } from "./BuilderContext";
import {
  REGISTRY_ASSETS,
  RegistryAsset,
  plainName,
  plainBlurb,
  TYPE_PLAIN,
  assetSource,
  needsConnection,
  assetPurpose,
  BlockPurpose,
  PURPOSE_META,
  PURPOSE_ORDER,
} from "./mockData";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Search,
  ArrowRight,
  Zap,
  ShieldCheck,
  Database,
  Plug,
  Bot,
  Server,
  Workflow,
  Eye,
  Building2,
  Check,
  Plus,
  LayoutGrid,
} from "lucide-react";

const TYPE_ICONS: Record<string, typeof Zap> = {
  Trigger: Zap,
  Action: Zap,
  Rule: ShieldCheck,
  "Data Model": Database,
  API: Plug,
  Workflow: Workflow,
  "AI Agent": Bot,
  "MCP Server": Server,
};

const PURPOSE_ICONS: Record<BlockPurpose, typeof Database> = {
  data: Database,
  rules: ShieldCheck,
  connect: Plug,
  automate: Workflow,
  ai: Bot,
};

export function StageRegistry({
  showContinue = true,
  selectable = true,
}: { showContinue?: boolean; selectable?: boolean } = {}) {
  const { setCurrentStage, selectedAssetIds, toggleAsset } = useBuilder();

  const [purposeFilter, setPurposeFilter] = useState<BlockPurpose | "all">("all");
  const [search, setSearch] = useState("");

  // Count blocks per purpose for the filter chips.
  const purposeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    REGISTRY_ASSETS.forEach((a) => {
      const p = assetPurpose(a);
      counts[p] = (counts[p] ?? 0) + 1;
    });
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return REGISTRY_ASSETS.filter((a) => {
      if (purposeFilter !== "all" && assetPurpose(a) !== purposeFilter) return false;
      if (q) {
        const haystack =
          `${plainName(a)} ${plainBlurb(a)} ${a.name} ${a.description} ${a.tags.join(" ")} ${a.domain} ${a.type}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [purposeFilter, search]);

  // Group the filtered results by purpose so the list reads as a few short,
  // labelled sections instead of one long scroll.
  const grouped = useMemo(() => {
    return PURPOSE_ORDER.map((purpose) => ({
      purpose,
      assets: filtered.filter((a) => assetPurpose(a) === purpose),
    })).filter((g) => g.assets.length > 0);
  }, [filtered]);

  const chips: { key: BlockPurpose | "all"; label: string; count: number }[] = [
    { key: "all", label: "All", count: REGISTRY_ASSETS.length },
    ...PURPOSE_ORDER.map((p) => ({
      key: p,
      label: PURPOSE_META[p].title,
      count: purposeCounts[p] ?? 0,
    })),
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Building block library
        </h2>
        <p className="text-slate-500 mt-1 text-sm">
          Ready-made pieces grouped by what they do. Preview any block to see
          exactly what it adds to your page.
        </p>
      </div>

      {/* Toolbar: search + purpose chips (compact, no heavy sidebar) */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search building blocks…"
            className="pl-9 h-11 rounded-lg bg-white border-slate-200"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => {
            const isActive = purposeFilter === chip.key;
            const Icon = chip.key === "all" ? LayoutGrid : PURPOSE_ICONS[chip.key];
            return (
              <button
                key={chip.key}
                onClick={() => setPurposeFilter(chip.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors",
                  isActive
                    ? "bg-[#005151] text-white border-[#005151]"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {chip.label}
                <span
                  className={cn(
                    "text-[11px] font-mono",
                    isActive ? "text-white/70" : "text-slate-400"
                  )}
                >
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grouped results */}
      {grouped.length === 0 ? (
        <div className="px-4 py-12 text-center text-sm text-slate-400 bg-white border border-slate-200 rounded-xl">
          No building blocks match your search.
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ purpose, assets }) => {
            const Icon = PURPOSE_ICONS[purpose];
            const meta = PURPOSE_META[purpose];
            return (
              <section key={purpose} className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#005151]/10 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#005151]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 leading-tight">
                      {meta.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      {meta.subtitle}
                    </p>
                  </div>
                  <span className="ml-auto text-[11px] font-mono text-slate-400">
                    {assets.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {assets.map((asset) => (
                    <BlockCard
                      key={asset.id}
                      asset={asset}
                      selectable={selectable}
                      selected={selectedAssetIds.includes(asset.id)}
                      onToggle={() => toggleAsset(asset.id)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Footer action bar */}
      {showContinue && (
        <div className="sticky bottom-0 flex items-center justify-between p-4 bg-white border border-slate-200 rounded-lg shadow-lg">
          <div className="flex items-center gap-3">
            <Badge className="bg-[#005151]/10 text-[#005151] hover:bg-[#005151]/10 border-[#005151]/20 shadow-none text-base px-3 py-1">
              {selectedAssetIds.length} Selected
            </Badge>
            <span className="text-sm text-slate-600">
              {selectedAssetIds.length === 0
                ? "Select one or more blocks to build with."
                : "Carry these blocks into the build step."}
            </span>
          </div>
          <Button
            onClick={() => setCurrentStage(2)}
            disabled={selectedAssetIds.length === 0}
            className="bg-[#005151] hover:bg-[#003d3d]"
          >
            Continue to Build <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Block card                                                          */
/* ------------------------------------------------------------------ */

function BlockCard({
  asset,
  selected,
  onToggle,
  selectable = true,
}: {
  asset: RegistryAsset;
  selected: boolean;
  onToggle: () => void;
  selectable?: boolean;
}) {
  const { openDetail, isConnected, connectAsset } = useBuilder();
  const Icon = TYPE_ICONS[asset.type] ?? Plug;
  const source = assetSource(asset);
  const requiresConnection = needsConnection(asset);
  const connected = isConnected(asset.id);
  const isSelected = selectable && selected;

  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border bg-white shadow-sm transition-colors p-4",
        isSelected ? "border-[#005151]/40 ring-1 ring-[#005151]/15" : "border-slate-200"
      )}
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
          <Icon className="w-4.5 h-4.5 text-slate-500" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-slate-900 leading-tight">
            {plainName(asset)}
          </div>
          <div className="text-xs text-slate-500 leading-snug mt-0.5 line-clamp-2">
            {plainBlurb(asset)}
          </div>
        </div>
        {isSelected && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#005151] bg-[#005151]/8 px-2 py-0.5 rounded-full shrink-0">
            <Check className="w-3 h-3" /> Added
          </span>
        )}
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-3 text-[11px]">
        <span className="inline-flex items-center gap-1 text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
          {TYPE_PLAIN[asset.type]}
        </span>
        <span className="inline-flex items-center gap-1 text-slate-400">
          <Building2 className="w-3 h-3" />
          {source.product} · {source.module}
        </span>
        {requiresConnection &&
          (connected ? (
            <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
              <Check className="w-3 h-3" /> Connected
            </span>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                connectAsset(asset.id);
              }}
              className="inline-flex items-center gap-1 font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full hover:bg-amber-100 transition-colors"
            >
              <Plug className="w-3 h-3" /> Connect
            </button>
          ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 mt-3.5 pt-3 border-t border-slate-100">
        <Button
          variant="outline"
          size="sm"
          onClick={() => openDetail(asset.id)}
          className="flex-1 border-slate-200 text-slate-700 hover:bg-slate-50"
        >
          <Eye className="w-3.5 h-3.5 mr-1.5" /> Preview
        </Button>
        {selectable && (
          <Button
            size="sm"
            onClick={onToggle}
            className={cn(
              "flex-1",
              isSelected
                ? "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                : "bg-[#005151] hover:bg-[#003d3d] text-white"
            )}
          >
            {isSelected ? (
              "Remove"
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 mr-1.5" /> Add
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
