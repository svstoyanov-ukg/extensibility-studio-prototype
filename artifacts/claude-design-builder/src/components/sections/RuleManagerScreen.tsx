import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Search, Plus, ShieldCheck, AlertTriangle, Zap, Filter } from "lucide-react";

type Rule = {
  id: string;
  name: string;
  description: string;
  trigger: string;
  category: "Validation" | "Compliance" | "Automation";
  scope: string;
  enabled: boolean;
  lastFired: string;
};

const INITIAL_RULES: Rule[] = [
  { id: "r1", name: "Block negative PTO balance", description: "Reject requests exceeding remaining balance.", trigger: "On submit", category: "Validation", scope: "Global", enabled: true, lastFired: "12 min ago" },
  { id: "r2", name: "Region-specific PTO types", description: "Filter PTO types by employee work location.", trigger: "On load", category: "Compliance", scope: "EU, APAC", enabled: true, lastFired: "1 hour ago" },
  { id: "r3", name: "Auto-notify manager", description: "Send approval notification when request submitted.", trigger: "On submit", category: "Automation", scope: "Global", enabled: true, lastFired: "8 min ago" },
  { id: "r4", name: "Blackout period lock", description: "Prevent PTO requests during fiscal close.", trigger: "On submit", category: "Compliance", scope: "Finance", enabled: false, lastFired: "3 days ago" },
  { id: "r5", name: "Escalate stale approvals", description: "Notify HR if a request is pending over 5 days.", trigger: "Scheduled", category: "Automation", scope: "Global", enabled: true, lastFired: "Yesterday" },
  { id: "r6", name: "Minimum notice window", description: "Require 48h notice for non-emergency PTO.", trigger: "On submit", category: "Validation", scope: "Global", enabled: false, lastFired: "1 week ago" },
];

const CATEGORY_META: Record<Rule["category"], { icon: typeof ShieldCheck; style: string }> = {
  Validation: { icon: ShieldCheck, style: "bg-blue-50 text-blue-700 border-blue-200" },
  Compliance: { icon: AlertTriangle, style: "bg-amber-50 text-amber-700 border-amber-200" },
  Automation: { icon: Zap, style: "bg-violet-50 text-violet-700 border-violet-200" },
};

const FILTERS = ["All", "Validation", "Compliance", "Automation"] as const;

export function RuleManagerScreen() {
  const [rules, setRules] = useState<Rule[]>(INITIAL_RULES);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [search, setSearch] = useState("");

  const toggle = (id: string) =>
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));

  const filtered = rules.filter((r) => {
    if (filter !== "All" && r.category !== filter) return false;
    const q = search.trim().toLowerCase();
    if (q && !`${r.name} ${r.description}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const activeCount = rules.filter((r) => r.enabled).length;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Rule Manager</h2>
          <p className="text-slate-500 mt-1">Govern validations, compliance, and automation across your extension.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" /> New Rule
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Rules" value={rules.length} icon={Filter} />
        <StatCard label="Active" value={activeCount} icon={ShieldCheck} accent="text-primary" />
        <StatCard label="Compliance" value={rules.filter((r) => r.category === "Compliance").length} icon={AlertTriangle} accent="text-amber-600" />
        <StatCard label="Automation" value={rules.filter((r) => r.category === "Automation").length} icon={Zap} accent="text-violet-600" />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-sm font-medium border transition-colors",
                filter === f
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              )}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search rules..."
            className="pl-9 h-10 rounded-lg bg-white border-slate-200"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-slate-400 bg-white border border-slate-200 rounded-lg">
            No rules match your filters.
          </div>
        ) : (
          filtered.map((rule) => {
            const meta = CATEGORY_META[rule.category];
            const Icon = meta.icon;
            return (
              <div
                key={rule.id}
                className={cn(
                  "flex items-center gap-4 p-4 bg-white border rounded-lg shadow-sm transition-colors",
                  rule.enabled ? "border-slate-200" : "border-slate-200 opacity-70"
                )}
              >
                <div className="w-9 h-9 rounded-md bg-slate-100 flex items-center justify-center shrink-0">
                  <Icon className="w-4.5 h-4.5 text-slate-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm text-slate-900">{rule.name}</span>
                    <Badge variant="outline" className={cn("text-[10px] uppercase tracking-wide shadow-none", meta.style)}>
                      {rule.category}
                    </Badge>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{rule.description}</div>
                </div>
                <div className="hidden lg:flex flex-col items-end text-xs text-slate-500 shrink-0 w-28">
                  <span className="font-medium text-slate-600">{rule.trigger}</span>
                  <span>Scope: {rule.scope}</span>
                </div>
                <div className="hidden md:block text-xs text-slate-400 shrink-0 w-24 text-right">
                  {rule.lastFired}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={cn("text-xs font-medium hidden sm:inline", rule.enabled ? "text-emerald-600" : "text-slate-400")}>
                    {rule.enabled ? "On" : "Off"}
                  </span>
                  <Switch checked={rule.enabled} onCheckedChange={() => toggle(rule.id)} />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  accent = "text-slate-900",
}: {
  label: string;
  value: number;
  icon: typeof ShieldCheck;
  accent?: string;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</span>
        <Icon className="w-4 h-4 text-slate-300" />
      </div>
      <div className={cn("text-2xl font-bold mt-2 font-mono", accent)}>{value}</div>
    </div>
  );
}
