import { useState } from "react";
import { useBuilder, PageDeployment } from "../BuilderContext";
import { useNavigation } from "../NavigationContext";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Search, CheckCircle2, Send, Boxes, Files, ChevronRight, Clock, Bell, ArrowRight } from "lucide-react";

type ExtensionItem = {
  id: string;
  name: string;
  testsPassed: boolean;
  governancePassed: boolean;
};

const EXTENSION_ITEMS: ExtensionItem[] = [
  { id: "r1", name: "sdddd", testsPassed: false, governancePassed: false },
  { id: "r2", name: "test2", testsPassed: false, governancePassed: false },
  { id: "r3", name: "test123", testsPassed: false, governancePassed: false },
  { id: "r4", name: "Data Pipeline", testsPassed: false, governancePassed: false },
  { id: "r5", name: "test", testsPassed: false, governancePassed: false },
  { id: "r6", name: "Data Pipeline Csv to model", testsPassed: false, governancePassed: false },
  { id: "r7", name: "Minor Meal Break Compliance", testsPassed: false, governancePassed: false },
];

export function SubmitForReviewScreen() {
  const { pageDeployments, submitForReview } = useBuilder();
  const { setActiveSection } = useNavigation();
  const [search, setSearch] = useState("");

  const readyToSubmit = pageDeployments.filter(
    (p) => p.sandboxDeployed && p.testsPassed && p.governanceApproved && !p.submitted && !p.reviewRequested
  ).length;
  const awaitingApproval = pageDeployments.filter((p) => p.reviewRequested && !p.submitted).length;
  const submittedCount = pageDeployments.filter((p) => p.submitted).length;

  const q = search.trim().toLowerCase();
  const pages = q ? pageDeployments.filter((p) => p.name.toLowerCase().includes(q)) : pageDeployments;
  const extensions = q ? EXTENSION_ITEMS.filter((e) => e.name.toLowerCase().includes(q)) : EXTENSION_ITEMS;
  const nothingMatches = pages.length === 0 && extensions.length === 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Submit for Review</h2>
        <p className="text-slate-500 mt-1">Submit validated pages for partner review and promotion to staging/production.</p>
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3">
        <Bell className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-900">
          Submitting a page sends a release-approval request to{" "}
          <button
            onClick={() => setActiveSection("notifications")}
            className="font-semibold underline underline-offset-2 hover:text-blue-700 inline-flex items-center gap-0.5"
          >
            Notifications <ArrowRight className="w-3 h-3" />
          </button>
          . The page promotes to production only after the request is approved there.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border border-emerald-200 bg-emerald-50 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 font-mono leading-none">{readyToSubmit}</div>
            <div className="text-xs text-slate-500 mt-1">Ready to Submit</div>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border border-amber-200 bg-amber-50 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 font-mono leading-none">{awaitingApproval}</div>
            <div className="text-xs text-slate-500 mt-1">Awaiting Approval</div>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border border-blue-200 bg-blue-50 flex items-center justify-center shrink-0">
            <Send className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 font-mono leading-none">{submittedCount}</div>
            <div className="text-xs text-slate-500 mt-1">Deployed</div>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search pages and extensions..."
          className="pl-9 h-10 rounded-lg bg-white border-slate-200"
        />
      </div>

      <div className="space-y-3">
        {nothingMatches ? (
          <div className="bg-white border border-slate-200 rounded-lg py-12 text-center text-sm text-slate-400 shadow-sm">
            No items match your search.
          </div>
        ) : (
          <>
            {pages.map((p) => (
              <PageReviewRow
                key={p.id}
                page={p}
                onSubmit={() => submitForReview(p.id)}
                onViewNotifications={() => setActiveSection("notifications")}
              />
            ))}
            {extensions.map((e) => (
              <ExtensionReviewRow key={e.id} item={e} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function PageReviewRow({
  page,
  onSubmit,
  onViewNotifications,
}: {
  page: PageDeployment;
  onSubmit: () => void;
  onViewNotifications: () => void;
}) {
  const awaiting = page.reviewRequested && !page.submitted;
  const ready =
    page.sandboxDeployed && page.testsPassed && page.governanceApproved && !page.submitted && !page.reviewRequested;
  return (
    <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 shadow-sm flex items-center gap-4">
      <div className="w-9 h-9 rounded-md bg-slate-100 flex items-center justify-center shrink-0">
        <Files className="w-4 h-4 text-slate-500" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-slate-900 truncate">{page.name}</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
        </div>
        <div className="flex items-center gap-2 mt-1.5">
          <GateBadge label="Tests" passed={page.testsPassed} />
          <GateBadge label="Governance" passed={page.governanceApproved} />
        </div>
      </div>
      {page.submitted ? (
        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 shrink-0 shadow-none">
          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Deployed
        </Badge>
      ) : awaiting ? (
        <button
          onClick={onViewNotifications}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium shrink-0 transition-colors bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
        >
          <Clock className="w-3.5 h-3.5" /> Awaiting Approval
        </button>
      ) : (
        <button
          disabled={!ready}
          onClick={ready ? onSubmit : undefined}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium shrink-0 transition-colors",
            ready
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : "bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed"
          )}
        >
          <Send className="w-3.5 h-3.5" /> {ready ? "Submit" : "Not ready"}
        </button>
      )}
      <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
    </div>
  );
}

function ExtensionReviewRow({ item }: { item: ExtensionItem }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 shadow-sm flex items-center gap-4">
      <div className="w-9 h-9 rounded-md bg-slate-100 flex items-center justify-center shrink-0">
        <Boxes className="w-4 h-4 text-slate-500" />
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
