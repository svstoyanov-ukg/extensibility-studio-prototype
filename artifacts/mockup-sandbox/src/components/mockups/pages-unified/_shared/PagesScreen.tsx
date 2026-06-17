import { useMemo, useState } from "react";
import { useBuilder } from "./BuilderContext";
import { usePages } from "./PagesContext";
import { PageRecord, PageStatus, reviewerById } from "./pagesData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  Sparkles,
  Bot,
  FileText,
  LayoutDashboard,
  BookOpen,
  Plus,
  Search,
  BarChart3,
  MessageSquare,
  Globe2,
  Lock,
  MoreVertical,
  Edit3,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Thumbnail sketches (from the Visual Gallery), retoned to the        */
/* redesign palette so the gallery feels like one app with the builder.*/
/* ------------------------------------------------------------------ */

type ThumbnailType = "form" | "dashboard" | "checklist" | "document" | "kanban";

const ThumbnailForm = () => (
  <div className="w-full h-full bg-white p-3 flex flex-col gap-2 rounded-t-lg shadow-sm border border-slate-100">
    <div className="w-1/3 h-2 bg-slate-200 rounded-full mb-1" />
    <div className="w-full h-8 bg-slate-50 rounded border border-slate-100" />
    <div className="flex gap-2">
      <div className="w-1/2 h-8 bg-slate-50 rounded border border-slate-100" />
      <div className="w-1/2 h-8 bg-slate-50 rounded border border-slate-100" />
    </div>
    <div className="w-full h-16 bg-slate-50 rounded border border-slate-100 mt-1" />
    <div className="w-1/4 h-6 bg-[#005151] rounded mt-auto opacity-80" />
  </div>
);

const ThumbnailDashboard = () => (
  <div className="w-full h-full bg-slate-50 p-2 flex flex-col gap-2 rounded-t-lg shadow-sm border border-slate-100">
    <div className="flex gap-2 h-1/3">
      <div className="flex-1 bg-white rounded border border-slate-100 p-1.5 flex flex-col justify-between">
        <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-emerald-500" /></div>
        <div className="w-2/3 h-1.5 bg-slate-200 rounded-full" />
      </div>
      <div className="flex-1 bg-white rounded border border-slate-100 p-1.5 flex flex-col justify-between">
        <div className="w-4 h-4 rounded-full bg-[#005151]/15 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-[#005151]" /></div>
        <div className="w-1/2 h-1.5 bg-slate-200 rounded-full" />
      </div>
      <div className="flex-1 bg-white rounded border border-slate-100 p-1.5 flex flex-col justify-between">
        <div className="w-4 h-4 rounded-full bg-amber-100 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-amber-500" /></div>
        <div className="w-3/4 h-1.5 bg-slate-200 rounded-full" />
      </div>
    </div>
    <div className="flex-1 bg-white rounded border border-slate-100 flex items-end p-2 gap-1.5">
      {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
        <div key={i} className="flex-1 bg-slate-200 rounded-t-sm" style={{ height: `${h}%` }} />
      ))}
    </div>
  </div>
);

const ThumbnailChecklist = () => (
  <div className="w-full h-full bg-white p-3 flex flex-col gap-2.5 rounded-t-lg shadow-sm border border-slate-100">
    <div className="w-1/2 h-2.5 bg-slate-200 rounded-full mb-1" />
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="flex items-center gap-2">
        <div className={cn("w-3.5 h-3.5 rounded-sm border flex-shrink-0", i <= 2 ? "bg-[#005151] border-[#005151]" : "border-slate-200")} />
        <div className="flex flex-col gap-1 w-full">
          <div className={cn("h-1.5 rounded-full", i <= 2 ? "bg-slate-300 w-3/4" : "bg-slate-200 w-full")} />
        </div>
      </div>
    ))}
  </div>
);

const ThumbnailDocument = () => (
  <div className="w-full h-full bg-slate-50 p-3 flex justify-center items-center rounded-t-lg shadow-sm border border-slate-100">
    <div className="w-2/3 h-full bg-white rounded shadow-sm border border-slate-200 p-2 flex flex-col gap-1.5">
      <div className="w-3/4 h-2 bg-slate-300 rounded-full mb-1" />
      <div className="w-full h-1 bg-slate-100 rounded-full" />
      <div className="w-full h-1 bg-slate-100 rounded-full" />
      <div className="w-5/6 h-1 bg-slate-100 rounded-full" />
      <div className="w-full h-16 bg-slate-50 rounded mt-1" />
      <div className="w-full h-1 bg-slate-100 rounded-full mt-1" />
      <div className="w-4/5 h-1 bg-slate-100 rounded-full" />
    </div>
  </div>
);

const ThumbnailKanban = () => (
  <div className="w-full h-full bg-slate-50 p-2 flex gap-2 rounded-t-lg shadow-sm border border-slate-100">
    {[1, 2, 3].map((col) => (
      <div key={col} className="flex-1 flex flex-col gap-1.5">
        <div className="w-1/2 h-1.5 bg-slate-300 rounded-full mb-0.5" />
        {col === 1 && [1, 2].map((i) => <div key={i} className="w-full h-10 bg-white rounded shadow-sm border border-slate-100" />)}
        {col === 2 && [1, 2, 3].map((i) => <div key={i} className="w-full h-12 bg-white rounded shadow-sm border border-slate-100" />)}
        {col === 3 && [1].map((i) => <div key={i} className="w-full h-16 bg-white rounded shadow-sm border border-slate-100" />)}
      </div>
    ))}
  </div>
);

function getThumbnail(type: ThumbnailType) {
  switch (type) {
    case "form": return <ThumbnailForm />;
    case "dashboard": return <ThumbnailDashboard />;
    case "checklist": return <ThumbnailChecklist />;
    case "document": return <ThumbnailDocument />;
    case "kanban": return <ThumbnailKanban />;
    default: return <ThumbnailForm />;
  }
}

// The lifecycle PageRecords don't carry a thumbnail kind, so derive one — by id
// for the seed pages, falling back to a keyword guess for anything new.
const THUMB_BY_ID: Record<string, ThumbnailType> = {
  p1: "form",
  p2: "kanban",
  p3: "dashboard",
  p4: "document",
  p5: "checklist",
  p6: "document",
};

function thumbnailFor(page: PageRecord): ThumbnailType {
  if (THUMB_BY_ID[page.id]) return THUMB_BY_ID[page.id];
  const t = `${page.name} ${page.route}`.toLowerCase();
  if (/dashboard|balance|metric|report/.test(t)) return "dashboard";
  if (/approv|board|queue|track/.test(t)) return "kanban";
  if (/onboard|checklist|step|guide/.test(t)) return "checklist";
  if (/policy|policies|doc|summary|knowledge/.test(t)) return "document";
  return "form";
}

// Plain-language usage signal pulled from the page's insights, mirroring the
// gallery's "1,284 opened • 318 submitted • 94% completed" style.
function usageFor(page: PageRecord): string | null {
  if (!page.insights) return null;
  return page.insights.metrics
    .map((m) => `${m.value} ${m.label.toLowerCase()}`)
    .join(" • ");
}

function reviewInfoFor(page: PageRecord): string | null {
  if (page.status !== "In review") return null;
  const reviewer = reviewerById(page.reviewerId);
  const open = page.comments.filter((c) => !c.resolved).length;
  const reviewerPart = reviewer ? `Reviewer: ${reviewer.name}` : "Awaiting reviewer";
  const commentPart = open > 0 ? ` • ${open} open ${open === 1 ? "comment" : "comments"}` : "";
  return `${reviewerPart}${commentPart}`;
}

const STATUS_COLOR: Record<PageStatus, string> = {
  Published: "bg-emerald-100 text-emerald-800 border-emerald-200",
  "In review": "bg-amber-100 text-amber-800 border-amber-200",
  Draft: "bg-slate-100 text-slate-700 border-slate-200",
};

/* ------------------------------------------------------------------ */
/* Goal-first hero (from the Goal Launcher), wired to the builder       */
/* ------------------------------------------------------------------ */

const TEMPLATES: { icon: typeof FileText; title: string; desc: string; goal: string }[] = [
  {
    icon: FileText,
    title: "Collect a request",
    desc: "Forms with approval routing",
    goal: "A form that lets employees submit a request and routes it to the right person for approval.",
  },
  {
    icon: LayoutDashboard,
    title: "Show a dashboard",
    desc: "Metrics and data views",
    goal: "A dashboard that shows key metrics and live data views for the team.",
  },
  {
    icon: BookOpen,
    title: "Share knowledge",
    desc: "Policies and static content",
    goal: "A page that shares policies and reference content people can read and search.",
  },
];

function GoalHero() {
  const { openBuilder } = useBuilder();
  const [composer, setComposer] = useState("");

  const submit = () => openBuilder(composer.trim() || undefined);

  return (
    <section className="space-y-6 text-center">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#003d3d]">
          What do you want to build?
        </h1>
        <p className="text-base text-slate-500 max-w-xl mx-auto">
          Describe your goal, or start with a common template. We'll set up the
          page and take you straight to configuring it.
        </p>
      </div>

      {/* Chat composer — clicking/submitting opens the builder's setup step */}
      <div className="max-w-2xl mx-auto relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-[#005151]/15 to-[#E5FF1E]/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="relative bg-white rounded-2xl shadow-sm border border-slate-200 p-2 flex items-center focus-within:ring-2 focus-within:ring-[#005151] focus-within:border-transparent transition-all">
          <Bot className="w-6 h-6 text-[#005151] ml-3 shrink-0" />
          <input
            type="text"
            value={composer}
            onChange={(e) => setComposer(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="e.g., 'A form to let employees request new equipment'"
            className="flex-1 min-w-0 bg-transparent border-none outline-none focus:ring-0 text-base px-3 py-3 placeholder:text-slate-400"
          />
          <Button
            onClick={submit}
            className="bg-[#005151] hover:bg-[#003d3d] text-white rounded-xl px-5 h-11 shrink-0"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Generate
          </Button>
        </div>
      </div>

      {/* Template starters — each opens the builder pre-seeded with a goal */}
      <div className="pt-2">
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">
          Or start from a template
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-w-3xl mx-auto text-left">
          {TEMPLATES.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.title}
                onClick={() => openBuilder(t.goal)}
                className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-white hover:border-[#005151]/50 hover:shadow-md transition-all group/card"
              >
                <div className="p-2.5 rounded-lg bg-[#005151]/10 text-[#005151] group-hover/card:bg-[#005151] group-hover/card:text-white transition-colors shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900 group-hover/card:text-[#003d3d]">
                    {t.title}
                  </h3>
                  <p className="text-sm text-slate-500 mt-0.5">{t.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Visual gallery of existing pages (cards) → open the detail view      */
/* ------------------------------------------------------------------ */

const FILTERS = ["All", "Published", "In review", "Draft"] as const;

function PageCard({ page }: { page: PageRecord }) {
  const { openPage } = usePages();
  const usage = usageFor(page);
  const reviewInfo = reviewInfoFor(page);

  return (
    <div
      onClick={() => openPage(page.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openPage(page.id);
        }
      }}
      className="group relative flex flex-col h-[280px] bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#005151]"
    >
      {/* Thumbnail */}
      <div className="h-[140px] bg-slate-100 relative overflow-hidden flex items-end justify-center px-6 pt-6 group-hover:bg-slate-200/50 transition-colors">
        <div className="absolute top-3 left-3 z-10">
          <Badge variant="outline" className={cn("font-medium bg-white/90 backdrop-blur-sm border-transparent shadow-sm", STATUS_COLOR[page.status])}>
            {page.status}
          </Badge>
        </div>
        <div className="absolute inset-0 bg-slate-900/5 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
          <Button
            size="sm"
            onClick={(e) => { e.stopPropagation(); openPage(page.id); }}
            className="bg-[#005151] hover:bg-[#003d3d] text-white shadow-sm font-medium"
          >
            <Edit3 className="w-4 h-4 mr-1.5" /> Open
          </Button>
        </div>
        <div className="w-full h-[110px] transform origin-bottom transition-transform group-hover:scale-[1.02]">
          {getThumbnail(thumbnailFor(page))}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-slate-900 truncate" title={page.name}>{page.name}</h3>
          <MoreVertical className="w-4 h-4 text-slate-300 shrink-0" />
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3 font-mono bg-slate-50 w-fit px-1.5 py-0.5 rounded border border-slate-100">
          {page.route}
        </div>

        <div className="mt-auto">
          {usage ? (
            <div className="text-xs text-slate-500 flex items-center gap-1.5 mb-2.5 line-clamp-1" title={usage}>
              <BarChart3 className="w-3.5 h-3.5 text-[#005151]" />
              {usage}
            </div>
          ) : reviewInfo ? (
            <div className="text-xs text-amber-600 flex items-center gap-1.5 mb-2.5 line-clamp-1 bg-amber-50 rounded px-1.5 py-0.5 w-fit border border-amber-100" title={reviewInfo}>
              <MessageSquare className="w-3.5 h-3.5" />
              {reviewInfo}
            </div>
          ) : (
            <div className="text-xs text-slate-400 flex items-center gap-1.5 mb-2.5">
              <FileText className="w-3.5 h-3.5" />
              No recent activity
            </div>
          )}
          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2">
              <Avatar className="w-6 h-6 border border-slate-200">
                <AvatarFallback className="bg-slate-100 text-[10px] text-slate-600 font-medium">{page.ownerInitials}</AvatarFallback>
              </Avatar>
              <span className="text-xs text-slate-500 font-medium">Updated {page.updated}</span>
            </div>
            <div className="text-slate-400" title={page.visibility === "Public" ? "Public page" : "Internal only"}>
              {page.visibility === "Public" ? <Globe2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PagesScreen() {
  const { openBuilder } = useBuilder();
  const { pages } = usePages();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () =>
      pages.filter((p) => {
        const q = search.trim().toLowerCase();
        const matchesSearch = !q || `${p.name} ${p.route}`.toLowerCase().includes(q);
        const matchesFilter = filter === "All" ? true : p.status === filter;
        return matchesSearch && matchesFilter;
      }),
    [pages, search, filter]
  );

  return (
    <div className="space-y-10">
      {/* Goal-first launcher */}
      <GoalHero />

      {/* Existing pages, as a visual gallery */}
      <section className="space-y-4 pt-8 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Your pages</h2>
            <p className="text-slate-500 text-sm mt-0.5">
              Open any page to design, test, review, and publish it.
            </p>
          </div>
          <Button onClick={() => openBuilder()} className="bg-[#005151] hover:bg-[#003d3d] text-white shadow-sm shrink-0">
            <Plus className="w-4 h-4 mr-2" /> New Page
          </Button>
        </div>

        {/* Controls */}
        <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center gap-3">
          <Tabs value={filter} className="w-full sm:w-auto" onValueChange={(v) => setFilter(v as (typeof FILTERS)[number])}>
            <TabsList className="bg-slate-100 p-1 h-10 w-full sm:w-auto grid grid-cols-4 sm:flex">
              <TabsTrigger value="All" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm">All</TabsTrigger>
              <TabsTrigger value="Published" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm">Published</TabsTrigger>
              <TabsTrigger value="In review" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm">In Review</TabsTrigger>
              <TabsTrigger value="Draft" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm">Drafts</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="relative w-full sm:max-w-xs sm:ml-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              placeholder="Find a page..."
              className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-[#005151] h-10 w-full"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Gallery grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filter === "All" && !search && (
            <button
              onClick={() => openBuilder()}
              className="group flex flex-col h-[280px] rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-[#005151]/40 transition-all items-center justify-center p-6 text-slate-500 hover:text-[#003d3d]"
            >
              <div className="w-12 h-12 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform group-hover:border-[#005151] group-hover:text-[#005151]">
                <Plus className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg mb-1">Create new page</h3>
              <p className="text-sm text-center opacity-80">Describe it, pick blocks, or build from scratch</p>
            </button>
          )}

          {filtered.map((page) => (
            <PageCard key={page.id} page={page} />
          ))}

          {filtered.length === 0 && (
            <div className="col-span-full py-12 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                <Search className="w-6 h-6 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-1">No pages found</h3>
              <p className="text-slate-500">
                {search ? `We couldn't find any pages matching "${search}"` : `No ${filter.toLowerCase()} pages yet.`}
              </p>
              <Button
                variant="link"
                className="text-[#005151] mt-2"
                onClick={() => { setSearch(""); setFilter("All"); }}
              >
                Show all pages
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
