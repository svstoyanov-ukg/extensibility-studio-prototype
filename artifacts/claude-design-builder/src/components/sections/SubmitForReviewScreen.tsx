import { useState } from "react";
import { useBuilder } from "../BuilderContext";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Search, CheckCircle2, Send, Boxes, Files, ChevronRight } from "lucide-react";

type ReviewItem = {
  id: string;
  name: string;
  kind: "extension" | "page";
  testsPassed: boolean;
  governancePassed: boolean;
};

const EXTENSION_ITEMS: ReviewItem[] = [
  { id: "r1", name: "sdddd", kind: "extension", testsPassed: false, governancePassed: false },
  { id: "r2", name: "test2", kind: "extension", testsPassed: false, governancePassed: false },
  { id: "r3", name: "test123", kind: "extension", testsPassed: false, governancePassed: false },
  { id: "r4", name: "Data Pipeline", kind: "extension", testsPassed: false, governancePassed: false },
  { id: "r5", name: "test", kind: "extension", testsPassed: false, governancePassed: false },
  { id: "r6", name: "Data Pipeline Csv to model", kind: "extension", testsPassed: false, governancePassed: false },
  { id: "r7", name: "Minor Meal Break Compliance", kind: "extension", testsPassed: false, governancePassed: false },
];

export function SubmitForReviewScreen() {
  const { pageDeployments } = useBuilder();
  const [search, setSearch] = useState("");

  const pageItems: ReviewItem[] = pageDeployments.map((p) => ({
    id: p.id,
    name: p.name,
    kind: "page",
    testsPassed: false,
    governancePassed: false,
  }));

  const items = [...pageItems, ...EXTENSION_ITEMS];

  const q = search.trim().toLowerCase();
  const filtered = q ? items.filter((i) => i.name.toLowerCase().includes(q)) : items;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Submit for Review</h2>
        <p className="text-slate-500 mt-1">Submit validated extensions for partner review and promotion to staging/production.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border border-emerald-200 bg-emerald-50 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 font-mono leading-none">0</div>
            <div className="text-xs text-slate-500 mt-1">Ready to Submit</div>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border border-blue-200 bg-blue-50 flex items-center justify-center shrink-0">
            <Send className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 font-mono leading-none">0</div>
            <div className="text-xs text-slate-500 mt-1">Submitted</div>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search extensions..."
          className="pl-9 h-10 rounded-lg bg-white border-slate-200"
        />
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg py-12 text-center text-sm text-slate-400 shadow-sm">
            No items match your search.
          </div>
        ) : (
          filtered.map((item) => <ReviewRow key={item.id} item={item} />)
        )}
      </div>
    </div>
  );
}

function ReviewRow({ item }: { item: ReviewItem }) {
  const Icon = item.kind === "page" ? Files : Boxes;
  return (
    <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 shadow-sm flex items-center gap-4">
      <div className="w-9 h-9 rounded-md bg-slate-100 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-slate-500" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-slate-900 truncate">{item.name}</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
        </div>
        <div className="flex items-center gap-2 mt-1.5">
          <GateBadge label="Tests" passed={item.testsPassed} />
          <GateBadge label="Governance" passed={item.governancePassed} />
        </div>
      </div>
      <button
        disabled
        className={cn(
          "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium shrink-0",
          "bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed"
        )}
      >
        <Send className="w-3.5 h-3.5" /> Not ready
      </button>
      <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
    </div>
  );
}

function GateBadge({ label, passed }: { label: string; passed: boolean }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-[10px] tracking-wide shadow-none gap-1",
        passed
          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
          : "bg-slate-50 text-slate-500 border-slate-200"
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full", passed ? "bg-emerald-500" : "bg-slate-300")} />
      {label}
    </Badge>
  );
}
