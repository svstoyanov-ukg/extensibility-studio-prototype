import { useState } from "react";
import { useBuilder } from "./BuilderContext";
import { useNavigation } from "./NavigationContext";
import { MOCK_DATA } from "./mockData";
import { DEFAULT_SUBMIT_FLOW, SEED_PAGES } from "./pagesData";
import { PublishExplainer } from "./PublishExplainer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  GitBranchPlus,
  Download,
  FileCode2,
  FileJson,
  FileText,
  Globe,
  ArrowRight,
  ArrowRightLeft,
  Users,
  Bot,
  Link2,
  ChevronDown,
  FlaskConical,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type GeneratedFile = {
  name: string;
  type: string;
  size: string;
  icon: typeof FileCode2;
};

const GENERATED_FILES: GeneratedFile[] = [
  { name: "index.html", type: "Markup", size: "2.4 KB", icon: FileCode2 },
  { name: "styles.css", type: "Stylesheet", size: "3.1 KB", icon: FileCode2 },
  { name: "app.js", type: "JavaScript", size: "1.8 KB", icon: FileCode2 },
  { name: "manifest.json", type: "Manifest", size: "0.5 KB", icon: FileJson },
  { name: "assets/icon.svg", type: "Asset", size: "1.2 KB", icon: FileCode2 },
];

export function Stage6TestDeploy() {
  const data = MOCK_DATA.test;
  const { toast } = useToast();
  const { addPageDeployment, closeBuilder, testRun, setCurrentStage } = useBuilder();
  const { setActiveSection } = useNavigation();

  // Honest publish gating: reflect what was actually exercised in the Test stage,
  // never a hard-coded "all passed". Only a fully-passing run clears for publish.
  const ran = testRun.passedIds.length + testRun.failedIds.length;
  const hasFailures = testRun.failedIds.length > 0;
  const tested = testRun.lastRunAt !== null;
  const allPassed =
    testRun.total > 0 && !hasFailures && testRun.passedIds.length >= testRun.total;
  const canPublish = allPassed;

  const testStatus = allPassed
    ? {
        tone: "ok" as const,
        Icon: CheckCircle2,
        title: "Tested and clear.",
        body: `All ${testRun.total} sample scenarios behaved exactly as expected — no failures.`,
      }
    : hasFailures
    ? {
        tone: "fail" as const,
        Icon: AlertTriangle,
        title: `${testRun.failedIds.length} scenario${testRun.failedIds.length === 1 ? "" : "s"} didn't behave as expected.`,
        body: "Fix the page or re-run them in the Test step before publishing.",
      }
    : tested
    ? {
        tone: "warn" as const,
        Icon: FlaskConical,
        title: `${ran} of ${testRun.total} scenarios checked.`,
        body: "Run the remaining scenarios in the Test step before publishing.",
      }
    : {
        tone: "warn" as const,
        Icon: FlaskConical,
        title: "Not tested yet.",
        body: "Run your sample scenarios in the Test step so you can publish with confidence.",
      };

  const TONE = {
    ok: { wrap: "border-emerald-200 bg-emerald-50/70", chip: "bg-emerald-100", icon: "text-emerald-600", text: "text-emerald-800" },
    warn: { wrap: "border-amber-200 bg-amber-50", chip: "bg-amber-100", icon: "text-amber-600", text: "text-amber-800" },
    fail: { wrap: "border-rose-200 bg-rose-50", chip: "bg-rose-100", icon: "text-rose-600", text: "text-rose-800" },
  }[testStatus.tone];
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [filesOpen, setFilesOpen] = useState(false);

  const pageName = "Global PTO Request";
  const submit = DEFAULT_SUBMIT_FLOW;
  // Reach: reuse the live PTO page's audience so the maker sees real distribution.
  const access = SEED_PAGES[0].access ?? [];

  const handleAddToPipeline = () => {
    setIsAdding(true);
    setTimeout(() => {
      addPageDeployment(pageName);
      setIsAdding(false);
      setIsAdded(true);
      toast({
        title: "Sent for review",
        description: "Your page entered the publish pipeline under Deployment → Build & Deploy.",
        variant: "default",
      });
    }, 1200);
  };

  const goToPipeline = () => {
    closeBuilder();
    setActiveSection("build-deploy");
  };

  const handleExport = (label: string) => {
    toast({
      title: `${label} started`,
      description: `Generating ${label.toLowerCase()} for ${pageName}…`,
      variant: "default",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Review &amp; publish</h2>
          <p className="text-slate-500 mt-1">Confirm where this page lives and who reaches it, then send it live.</p>
        </div>
        {isAdded && (
          <div className="flex items-center gap-3">
            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 px-4 py-2 text-sm shadow-none">
              <CheckCircle2 className="w-4 h-4 mr-2" /> Sent for review
            </Badge>
            <Button onClick={goToPipeline} variant="outline" className="border-[#005151]/30 text-[#005151] hover:bg-[#005151]/5">
              View in Build &amp; Deploy <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}
      </div>

      {/* Carries the REAL Test-stage result into publish (no hard-coded pass) */}
      <div className={cn("rounded-xl border px-4 py-3 flex items-center gap-3", TONE.wrap)}>
        <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0", TONE.chip)}>
          <testStatus.Icon className={cn("w-4 h-4", TONE.icon)} />
        </div>
        <div className={cn("text-sm flex-1", TONE.text)}>
          <span className="font-semibold">{testStatus.title}</span> {testStatus.body}
        </div>
        {!canPublish && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCurrentStage(3)}
            className="shrink-0 border-current/30 bg-white/60"
          >
            <FlaskConical className="w-3.5 h-3.5 mr-1.5" /> Go to Test
          </Button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          {/* WHERE people reach this page — leads the stage */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#005151]" /> Where this page lives
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-5">
              {/* Route */}
              <div className="flex items-center gap-3">
                <Link2 className="w-4 h-4 text-slate-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs text-slate-400">People open it at</div>
                  <code className="text-sm text-slate-800 font-medium">/pto/request</code>
                </div>
              </div>

              {/* Audience */}
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-2">Who can reach it</div>
                <div className="space-y-1.5">
                  {access.map((a) => (
                    <div key={a.id} className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2">
                      <div className={cn(
                        "w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[11px] font-semibold",
                        a.kind === "agent" ? "bg-[#E5FF1E]/30 text-[#005151]" : "bg-[#005151]/10 text-[#005151]"
                      )}>
                        {a.kind === "agent" ? <Bot className="w-3.5 h-3.5" /> : a.kind === "group" ? <Users className="w-3.5 h-3.5" /> : a.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-slate-800 leading-tight truncate">{a.name}</div>
                        <div className="text-[11px] text-slate-400 leading-tight truncate">{a.detail}</div>
                      </div>
                      <Badge variant="outline" className="shrink-0 text-[10px] border-slate-200 text-slate-500">{a.access}</Badge>
                    </div>
                  ))}
                </div>
              </div>

              {/* What happens on submit */}
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-2">What happens when someone submits</div>
                <div className="rounded-lg border border-[#005151]/15 bg-[#005151]/[0.04] px-3 py-3 flex items-start gap-2.5">
                  <ArrowRightLeft className="w-4 h-4 text-[#005151] mt-0.5 shrink-0" />
                  <div className="text-sm text-slate-600">
                    <span className="font-medium text-slate-800">{submit.actionLabel}</span> writes to{" "}
                    <span className="font-medium text-slate-800">{submit.destination}</span>. {submit.writeBackLabel}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <PublishExplainer />
        </div>

        <div className="col-span-1 space-y-6">
          {/* Primary publish action */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50">
              <CardTitle className="text-sm font-semibold">Publish</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-2.5">
              {!isAdded ? (
                <Button
                  onClick={handleAddToPipeline}
                  disabled={isAdding || !canPublish}
                  className="w-full bg-[#005151] hover:bg-[#003d3d] text-white justify-start disabled:opacity-50"
                >
                  {isAdding ? (
                    <span className="flex items-center">Sending…</span>
                  ) : (
                    <span className="flex items-center"><GitBranchPlus className="w-4 h-4 mr-2" /> Send for review &amp; publish</span>
                  )}
                </Button>
              ) : (
                <Button onClick={goToPipeline} className="w-full bg-[#005151] hover:bg-[#003d3d] text-white justify-start">
                  <ArrowRight className="w-4 h-4 mr-2" /> Open in Build &amp; Deploy
                </Button>
              )}
              <p className="text-[11px] text-slate-400 leading-relaxed px-0.5">
                {canPublish
                  ? "A reviewer signs off before it goes live. You don't push anything — the platform builds and rolls it out."
                  : "Run your sample scenarios in the Test step first — publishing unlocks once they pass."}
              </p>
            </CardContent>
          </Card>

          {/* Publish details */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#005151]" /> Publish details
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1">New version</div>
                <code className="text-sm text-slate-800 bg-slate-100 px-2 py-1 rounded">{data.testingResults.deploymentVersion}</code>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1">What we'll record</div>
                <div className="text-sm p-3 bg-slate-50 border border-slate-200 rounded text-slate-600">
                  Created the Global PTO Request page from the builder.
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Generated files — demoted to a collapsed, secondary disclosure */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <button
              onClick={() => setFilesOpen((o) => !o)}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors"
            >
              <span className="flex items-center gap-2 min-w-0">
                <FileCode2 className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-sm font-medium text-slate-700">Generated files &amp; export</span>
                <span className="hidden sm:inline text-[10px] font-semibold uppercase tracking-wide text-slate-400 bg-slate-100 rounded px-1.5 py-0.5 shrink-0">
                  Optional
                </span>
              </span>
              <ChevronDown className={cn("w-4 h-4 text-slate-400 shrink-0 transition-transform", filesOpen && "rotate-180")} />
            </button>
            {filesOpen && (
              <div className="border-t border-slate-100 animate-in fade-in slide-in-from-top-1 duration-200">
                <p className="text-xs text-slate-500 px-4 pt-3">
                  The platform handles these for you. Developers can inspect or export the build if they want to plug in their own tooling.
                </p>
                <ul className="divide-y divide-slate-100 px-2 py-2">
                  {GENERATED_FILES.map((file) => {
                    const FileIcon = file.icon;
                    return (
                      <li key={file.name} className="flex items-center justify-between px-2 py-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileIcon className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="text-xs font-mono text-slate-600 truncate">{file.name}</span>
                        </div>
                        <span className="text-[11px] text-slate-400 tabular-nums shrink-0">{file.size}</span>
                      </li>
                    );
                  })}
                </ul>
                <div className="px-4 pb-4 pt-1 grid grid-cols-1 gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleExport("Export as PDF")} className="w-full justify-start">
                    <FileText className="w-4 h-4 mr-2" /> Export as PDF
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleExport("Export as Standalone HTML")} className="w-full justify-start">
                    <Globe className="w-4 h-4 mr-2" /> Export standalone HTML
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleExport("Download Bundle")} className="w-full justify-start">
                    <Download className="w-4 h-4 mr-2" /> Download bundle (.zip)
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
