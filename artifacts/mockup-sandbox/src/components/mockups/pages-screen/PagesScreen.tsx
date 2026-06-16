import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Search, Plus, FileText, MoreHorizontal, Globe, Lock, Clock } from "lucide-react";

type PageRow = {
  id: string;
  name: string;
  route: string;
  status: "Published" | "Draft" | "In Review";
  visibility: "Public" | "Internal";
  updated: string;
  author: string;
};

const PAGES: PageRow[] = [
  { id: "p1", name: "PTO Request Form", route: "/pto/request", status: "Published", visibility: "Internal", updated: "2h ago", author: "A. Nguyen" },
  { id: "p2", name: "Manager Approvals", route: "/pto/approvals", status: "Published", visibility: "Internal", updated: "Yesterday", author: "A. Nguyen" },
  { id: "p3", name: "Team Balance Dashboard", route: "/pto/balances", status: "In Review", visibility: "Internal", updated: "3 days ago", author: "M. Patel" },
  { id: "p4", name: "Compliance Summary", route: "/pto/compliance", status: "Draft", visibility: "Internal", updated: "5 days ago", author: "M. Patel" },
  { id: "p5", name: "Employee Onboarding", route: "/onboarding", status: "Published", visibility: "Public", updated: "1 week ago", author: "J. Carter" },
  { id: "p6", name: "Policy Knowledge Base", route: "/policies", status: "Draft", visibility: "Public", updated: "2 weeks ago", author: "J. Carter" },
];

const STATUS_STYLES: Record<PageRow["status"], string> = {
  Published: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Draft: "bg-slate-50 text-slate-500 border-slate-200",
  "In Review": "bg-amber-50 text-amber-700 border-amber-200",
};

const FILTERS = ["All", "Published", "Draft", "In Review"] as const;

export function PagesScreen() {
  const openBuilder = () => {};
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [search, setSearch] = useState("");

  const filtered = PAGES.filter((p) => {
    if (filter !== "All" && p.status !== filter) return false;
    const q = search.trim().toLowerCase();
    if (q && !`${p.name} ${p.route}`.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="max-w-5xl mx-auto p-6 md:p-8">
        <div className="space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Pages</h2>
              <p className="text-slate-500 mt-1">Build and manage the screens that make up your extension.</p>
            </div>
            <Button onClick={openBuilder} className="bg-[#005151] hover:bg-[#003d3d] text-white">
              <Plus className="w-4 h-4 mr-2" /> New Page
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total Pages" value={PAGES.length} icon={FileText} />
            <StatCard label="Published" value={PAGES.filter((p) => p.status === "Published").length} icon={Globe} />
            <StatCard label="Drafts" value={PAGES.filter((p) => p.status === "Draft").length} icon={Clock} />
            <StatCard label="In Review" value={PAGES.filter((p) => p.status === "In Review").length} icon={Lock} />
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
                placeholder="Search pages..."
                className="pl-9 h-10 rounded-lg bg-white border-slate-200"
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
            <div className="grid grid-cols-12 gap-4 px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <div className="col-span-5">Page</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2">Visibility</div>
              <div className="col-span-2">Updated</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>
            {filtered.length === 0 ? (
              <div className="px-4 py-12 text-center text-sm text-slate-400">No pages match your filters.</div>
            ) : (
              filtered.map((page) => (
                <div
                  key={page.id}
                  className="grid grid-cols-12 gap-4 px-4 py-3 border-b border-slate-100 last:border-b-0 items-center hover:bg-slate-50 transition-colors"
                >
                  <div className="col-span-5 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4 text-slate-500" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-sm text-slate-900 leading-tight">{page.name}</div>
                      <div className="text-xs text-slate-500 font-mono truncate">{page.route}</div>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <Badge variant="outline" className={cn("text-[10px] uppercase tracking-wide shadow-none", STATUS_STYLES[page.status])}>
                      {page.status}
                    </Badge>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5 text-sm text-slate-600">
                    {page.visibility === "Public" ? (
                      <Globe className="w-3.5 h-3.5 text-slate-400" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    {page.visibility}
                  </div>
                  <div className="col-span-2 text-sm text-slate-500">{page.updated}</div>
                  <div className="col-span-1 flex justify-end">
                    <button className="p-1.5 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Page actions">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon }: { label: string; value: number; icon: typeof FileText }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</span>
        <Icon className="w-4 h-4 text-slate-300" />
      </div>
      <div className="text-2xl font-bold text-slate-900 mt-2 font-mono">{value}</div>
    </div>
  );
}
