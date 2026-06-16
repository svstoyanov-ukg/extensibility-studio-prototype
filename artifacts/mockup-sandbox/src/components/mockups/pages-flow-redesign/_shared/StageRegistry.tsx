import { useMemo, useState } from "react";
import { useBuilder } from "./BuilderContext";
import {
  REGISTRY_ASSETS,
  REGISTRY_DOMAINS,
  REGISTRY_TYPE_TABS,
  RegistryAsset,
  plainName,
  plainBlurb,
  TYPE_PLAIN,
  assetSource,
  needsConnection,
} from "./mockData";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import {
  Search,
  FolderOpen,
  ArrowRight,
  Zap,
  ShieldCheck,
  Database,
  Plug,
  Bot,
  Server,
  Workflow,
  LayoutGrid,
  List,
  Info,
  Building2,
  Check,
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

export function StageRegistry({
  showContinue = true,
  selectable = true,
}: { showContinue?: boolean; selectable?: boolean } = {}) {
  const { setCurrentStage, selectedAssetIds, toggleAsset } = useBuilder();

  const [domainFilter, setDomainFilter] = useState("All Domains");
  const [domainSearch, setDomainSearch] = useState("");
  const [typeTab, setTypeTab] = useState("All");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"list" | "grid">("list");

  const domainCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    REGISTRY_DOMAINS.forEach((d) => (counts[d] = 0));
    REGISTRY_ASSETS.forEach((a) => {
      counts[a.domain] = (counts[a.domain] ?? 0) + 1;
    });
    return counts;
  }, []);

  const activeTab = REGISTRY_TYPE_TABS.find((t) => t.label === typeTab) ?? REGISTRY_TYPE_TABS[0];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return REGISTRY_ASSETS.filter((a) => {
      if (domainFilter !== "All Domains" && a.domain !== domainFilter) return false;
      if (activeTab.types.length > 0 && !activeTab.types.includes(a.type)) return false;
      if (q) {
        const haystack = `${a.name} ${a.description} ${a.tags.join(" ")} ${a.domain} ${a.type}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [domainFilter, activeTab, search]);

  const visibleDomains = REGISTRY_DOMAINS.filter((d) =>
    d.toLowerCase().includes(domainSearch.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Building block library</h2>
        <p className="text-slate-500 mt-1">
          Ready-made pieces — data, rules, connections, and automations — you can add to your page
        </p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Domain Sidebar */}
        <aside className="col-span-12 md:col-span-3 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={domainSearch}
              onChange={(e) => setDomainSearch(e.target.value)}
              placeholder="Filter categories..."
              className="pl-9 h-10 rounded-full bg-white border-slate-200"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
            <button
              onClick={() => setDomainFilter("All Domains")}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors text-left",
                domainFilter === "All Domains"
                  ? "bg-blue-50 text-blue-700 font-medium"
                  : "text-slate-700 hover:bg-slate-50"
              )}
            >
              <span className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4" /> All categories
              </span>
              <Badge variant="secondary" className="bg-slate-100 text-slate-600 font-mono">
                {REGISTRY_ASSETS.length}
              </Badge>
            </button>

            {visibleDomains.map((domain) => {
              const isActive = domainFilter === domain;
              return (
                <button
                  key={domain}
                  onClick={() => setDomainFilter(domain)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors text-left border-t border-slate-100",
                    isActive
                      ? "bg-blue-50 text-blue-700 font-medium"
                      : "text-slate-700 hover:bg-slate-50"
                  )}
                >
                  <span>{domain}</span>
                  <span
                    className={cn(
                      "font-mono text-xs",
                      domainCounts[domain] === 0 ? "text-slate-300" : "text-slate-500"
                    )}
                  >
                    {domainCounts[domain]}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main results */}
        <div className="col-span-12 md:col-span-9 space-y-4">
          {/* Type tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {REGISTRY_TYPE_TABS.map((tab) => {
              const isActive = tab.label === typeTab;
              return (
                <button
                  key={tab.label}
                  onClick={() => setTypeTab(tab.label)}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full text-sm font-medium border transition-colors",
                    isActive
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search + view toggle */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search building blocks..."
                className="pl-9 h-11 rounded-lg bg-white border-slate-200"
              />
            </div>
            <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-white">
              <button
                onClick={() => setView("grid")}
                className={cn("p-2.5", view === "grid" ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:text-slate-600")}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setView("list")}
                className={cn("p-2.5", view === "list" ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:text-slate-600")}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Results */}
          {view === "list" ? (
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
              <div className="grid grid-cols-12 gap-4 px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <div className="col-span-5">Building block</div>
                <div className="col-span-2">Kind</div>
                <div className="col-span-2">Connection</div>
                <div className="col-span-3">Tags</div>
              </div>
              {filtered.length === 0 ? (
                <div className="px-4 py-12 text-center text-sm text-slate-400">No building blocks match your filters.</div>
              ) : (
                filtered.map((asset) => (
                  <RegistryRow
                    key={asset.id}
                    asset={asset}
                    selectable={selectable}
                    selected={selectedAssetIds.includes(asset.id)}
                    onToggle={() => toggleAsset(asset.id)}
                  />
                ))
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {filtered.length === 0 ? (
                <div className="col-span-full px-4 py-12 text-center text-sm text-slate-400 bg-white border border-slate-200 rounded-lg">
                  No building blocks match your filters.
                </div>
              ) : (
                filtered.map((asset) => (
                  <RegistryCard
                    key={asset.id}
                    asset={asset}
                    selectable={selectable}
                    selected={selectedAssetIds.includes(asset.id)}
                    onToggle={() => toggleAsset(asset.id)}
                  />
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer action bar */}
      {showContinue && (
        <div className="sticky bottom-0 flex items-center justify-between p-4 bg-white border border-slate-200 rounded-lg shadow-lg">
          <div className="flex items-center gap-3">
            <Badge className="bg-[#005151]/10 text-[#005151] hover:bg-[#005151]/10 border-[#005151]/20 shadow-none text-base px-3 py-1">
              {selectedAssetIds.length} Selected
            </Badge>
            <span className="text-sm text-slate-600">
              {selectedAssetIds.length === 0
                ? "Select one or more assets to build with."
                : "Carry these assets into the build step."}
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

function TypeCell({ type }: { type: RegistryAsset["type"] }) {
  const Icon = TYPE_ICONS[type] ?? Plug;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
      <Icon className="w-3.5 h-3.5 text-slate-400" />
      {TYPE_PLAIN[type] ?? type}
    </span>
  );
}

function TagList({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {tags.map((tag) => (
        <span key={tag} className="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
          {tag}
        </span>
      ))}
    </div>
  );
}

function DetailsButton({ assetId }: { assetId: string }) {
  const { openDetail } = useBuilder();
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        openDetail(assetId);
      }}
      className="text-slate-300 hover:text-[#005151] transition-colors shrink-0"
      aria-label="Details"
    >
      <Info className="w-3.5 h-3.5" />
    </button>
  );
}

function ConnectionCell({ asset }: { asset: RegistryAsset }) {
  const { isConnected, connectAsset } = useBuilder();
  if (!needsConnection(asset)) {
    return <span className="text-[11px] text-slate-300">Built in</span>;
  }
  return isConnected(asset.id) ? (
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
  );
}

function SourceLine({ asset }: { asset: RegistryAsset }) {
  const source = assetSource(asset);
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
      <Building2 className="w-3 h-3" />
      {source.product} · {source.module}
    </span>
  );
}

function RegistryRow({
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
  const Icon = TYPE_ICONS[asset.type] ?? Plug;
  const isSelected = selectable && selected;
  return (
    <div
      onClick={selectable ? onToggle : undefined}
      className={cn(
        "grid grid-cols-12 gap-4 px-4 py-3 border-b border-slate-100 last:border-b-0 items-center transition-colors",
        selectable && "cursor-pointer",
        isSelected ? "bg-blue-50/60" : "hover:bg-slate-50"
      )}
    >
      <div className="col-span-5 flex items-start gap-3">
        {selectable && (
          <Checkbox checked={selected} onCheckedChange={onToggle} onClick={(e) => e.stopPropagation()} className="mt-0.5" />
        )}
        <div className="w-7 h-7 rounded-md bg-slate-100 flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-slate-500" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-sm text-slate-900 leading-tight">{plainName(asset)}</span>
            <DetailsButton assetId={asset.id} />
          </div>
          <div className="text-xs text-slate-500 truncate">{plainBlurb(asset)}</div>
          <div className="mt-1">
            <SourceLine asset={asset} />
          </div>
        </div>
      </div>
      <div className="col-span-2">
        <TypeCell type={asset.type} />
      </div>
      <div className="col-span-2">
        <ConnectionCell asset={asset} />
      </div>
      <div className="col-span-3">
        <TagList tags={asset.tags} />
      </div>
    </div>
  );
}

function RegistryCard({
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
  const Icon = TYPE_ICONS[asset.type] ?? Plug;
  const isSelected = selectable && selected;
  return (
    <div
      onClick={selectable ? onToggle : undefined}
      className={cn(
        "p-4 rounded-lg border bg-white transition-colors shadow-sm",
        selectable && "cursor-pointer",
        isSelected ? "border-blue-300 bg-blue-50/60" : "border-slate-200 hover:bg-slate-50"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4 text-slate-500" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-sm text-slate-900 leading-tight">{plainName(asset)}</span>
              <DetailsButton assetId={asset.id} />
            </div>
            <div className="text-xs text-slate-500 mt-0.5 line-clamp-2">{plainBlurb(asset)}</div>
            <div className="mt-1.5">
              <SourceLine asset={asset} />
            </div>
          </div>
        </div>
        {selectable && (
          <Checkbox checked={selected} onCheckedChange={onToggle} onClick={(e) => e.stopPropagation()} />
        )}
      </div>
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <TypeCell type={asset.type} />
        <ConnectionCell asset={asset} />
      </div>
      <div className="mt-2">
        <TagList tags={asset.tags} />
      </div>
    </div>
  );
}
