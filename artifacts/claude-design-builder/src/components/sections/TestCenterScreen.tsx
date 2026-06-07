import { useState, useEffect, useRef } from "react";
import { useBuilder, PageDeployment } from "../BuilderContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  Zap,
  ListChecks,
  Database,
  BarChart3,
  Rocket,
  Send,
  Boxes,
  CheckCircle2,
  Loader2,
  Circle,
  PlayCircle,
  Info,
  RotateCcw,
} from "lucide-react";

const TABS = [
  { id: "runs", label: "Test Runs", icon: ListChecks },
  { id: "sandbox", label: "Sandbox Test", icon: Zap },
  { id: "data", label: "Test Data", icon: Database },
  { id: "coverage", label: "Coverage", icon: BarChart3 },
];

type TestCase = {
  id: string;
  name: string;
  desc: string;
  type: "Unit" | "Integration" | "Validation" | "Workflow" | "Security";
};

// Stubbed test suite — illustrates what an auto-generated test run would cover
// for a page assembled from registry assets (data, functions, workflows).
const TEST_SUITE: TestCase[] = [
  {
    id: "tc1",
    name: "Renders with seeded registry assets",
    desc: "Page mounts and binds PTO balance, allowed types, and approval data without errors.",
    type: "Unit",
  },
  {
    id: "tc2",
    name: "Submits a valid PTO request",
    desc: "POST to validate-pto-request with valid dates returns 200 and a confirmation id.",
    type: "Integration",
  },
  {
    id: "tc3",
    name: "Rejects a request that exceeds balance",
    desc: "Requesting more days than available surfaces an inline validation error.",
    type: "Validation",
  },
  {
    id: "tc4",
    name: "Routes to the manager approval workflow",
    desc: "A submitted request triggers pto-approval-process and notifies the manager.",
    type: "Workflow",
  },
  {
    id: "tc5",
    name: "Flags overlapping date ranges",
    desc: "Overlapping PTO requests are detected and blocked before submission.",
    type: "Validation",
  },
  {
    id: "tc6",
    name: "Enforces agent guardrails & PII redaction",
    desc: "AI assist respects configured guardrails and redacts sensitive fields.",
    type: "Security",
  },
];

const TYPE_STYLES: Record<TestCase["type"], string> = {
  Unit: "bg-slate-100 text-slate-600 border-slate-200",
  Integration: "bg-blue-50 text-blue-700 border-blue-200",
  Validation: "bg-amber-50 text-amber-700 border-amber-200",
  Workflow: "bg-violet-50 text-violet-700 border-violet-200",
  Security: "bg-rose-50 text-rose-700 border-rose-200",
};

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

export function TestCenterScreen() {
  const { pageDeployments, markTestsPassed } = useBuilder();
  const [tab, setTab] = useState("runs");
  const [method, setMethod] = useState("GET");
  const [runProgress, setRunProgress] = useState<Record<string, number>>({});
  const [running, setRunning] = useState<Record<string, boolean>>({});

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const sandboxPages = pageDeployments.filter((p) => p.sandboxDeployed);
  const pendingDeploy = pageDeployments.filter((p) => !p.sandboxDeployed);

  const runSuite = async (page: PageDeployment) => {
    setRunning((r) => ({ ...r, [page.id]: true }));
    setRunProgress((p) => ({ ...p, [page.id]: 0 }));
    for (let i = 0; i < TEST_SUITE.length; i++) {
      await sleep(420);
      if (!mountedRef.current) return;
      setRunProgress((p) => ({ ...p, [page.id]: i + 1 }));
    }
    if (!mountedRef.current) return;
    setRunning((r) => ({ ...r, [page.id]: false }));
    markTestsPassed(page.id);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Test Center</h2>
        <p className="text-slate-500 mt-1">Run the generated test suite for each deployment, then promote passing pages to Governance.</p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-transparent border-b border-slate-200 rounded-none w-full justify-start p-0 h-auto gap-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <TabsTrigger
                key={t.id}
                value={t.id}
                className={cn(
                  "rounded-none border-b-2 border-transparent px-3 pb-2.5 pt-1 text-sm text-slate-500",
                  "data-[state=active]:border-emerald-600 data-[state=active]:text-emerald-700 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                )}
              >
                <Icon className="w-4 h-4 mr-1.5" /> {t.label}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      {tab === "runs" ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/60 px-4 py-3 text-sm text-blue-800">
            <Info className="w-4 h-4 mt-0.5 shrink-0" />
            <p>
              Each page deployed to sandbox gets an auto-generated suite covering its registry assets — data bindings,
              function calls, validation rules, workflows, and guardrails. A page must pass every case here before it can
              move to <span className="font-medium">Governance</span>.
            </p>
          </div>

          {sandboxPages.length === 0 ? (
            <Card className="shadow-sm">
              <CardContent className="py-12 text-center text-sm text-slate-400">
                No pages in sandbox yet. Deploy a page in <span className="font-medium text-slate-500">Build &amp; Deploy</span> to generate its test suite.
              </CardContent>
            </Card>
          ) : (
            sandboxPages.map((page) => {
              const isRunning = running[page.id];
              const completed = page.testsPassed ? TEST_SUITE.length : runProgress[page.id] ?? 0;
              return (
                <Card key={page.id} className="shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Boxes className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="font-semibold text-sm text-slate-900 truncate">{page.name}</span>
                      {page.testsPassed ? (
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 shadow-none">
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> {TEST_SUITE.length}/{TEST_SUITE.length} Passed
                        </Badge>
                      ) : isRunning ? (
                        <Badge variant="outline" className="bg-sky-50 text-sky-700 border-sky-200 shadow-none">
                          <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> Running {completed}/{TEST_SUITE.length}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-slate-100 text-slate-500 border-slate-200 shadow-none">
                          Not run
                        </Badge>
                      )}
                    </div>
                    <Button
                      size="sm"
                      disabled={isRunning}
                      onClick={() => runSuite(page)}
                      className={cn(
                        "shrink-0 text-white",
                        page.testsPassed ? "bg-slate-600 hover:bg-slate-700" : "bg-emerald-600 hover:bg-emerald-700"
                      )}
                    >
                      {page.testsPassed ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Re-run
                        </>
                      ) : (
                        <>
                          <PlayCircle className="w-3.5 h-3.5 mr-1.5" /> Run Tests
                        </>
                      )}
                    </Button>
                  </div>
                  <CardContent className="p-0 divide-y divide-slate-100">
                    {TEST_SUITE.map((tc, idx) => {
                      const passed = page.testsPassed || idx < completed;
                      const active = isRunning && idx === completed;
                      return (
                        <div key={tc.id} className="flex items-start gap-3 px-5 py-3">
                          <span className="mt-0.5 shrink-0">
                            {passed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            ) : active ? (
                              <Loader2 className="w-4 h-4 text-sky-500 animate-spin" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-300" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={cn("text-sm font-medium", passed ? "text-slate-900" : "text-slate-600")}>
                                {tc.name}
                              </span>
                              <Badge
                                variant="outline"
                                className={cn("text-[10px] uppercase tracking-wide shadow-none", TYPE_STYLES[tc.type])}
                              >
                                {tc.type}
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">{tc.desc}</p>
                          </div>
                          <span className="text-[11px] text-slate-400 shrink-0 mt-0.5 font-mono">
                            {passed ? "PASS" : active ? "…" : "—"}
                          </span>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              );
            })
          )}

          {pendingDeploy.length > 0 && (
            <Card className="shadow-sm border-dashed">
              <CardContent className="p-4">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Awaiting sandbox deploy
                </div>
                <div className="space-y-1.5">
                  {pendingDeploy.map((p) => (
                    <div key={p.id} className="flex items-center gap-2 text-sm text-slate-500">
                      <Circle className="w-3.5 h-3.5 text-slate-300" />
                      <span className="font-medium text-slate-600">{p.name}</span>
                      <span className="text-xs text-slate-400">— deploy in Build &amp; Deploy to generate tests</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      ) : tab === "sandbox" ? (
        <div className="space-y-4">
          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2 mb-2">
                <Boxes className="w-3.5 h-3.5" /> Select Deployed Extension
              </div>
              <div className="flex items-center gap-3">
                <Select>
                  <SelectTrigger className="flex-1 h-10 bg-white border-slate-200">
                    <SelectValue placeholder="Select an extension..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ext-global-pto-v1">ext-global-pto-v1</SelectItem>
                    <SelectItem value="pto-request-form-v2">pto-request-form-v2</SelectItem>
                    <SelectItem value="manager-approvals-v1">manager-approvals-v1</SelectItem>
                  </SelectContent>
                </Select>
                <Button className="bg-emerald-700 hover:bg-emerald-800 text-white shrink-0">
                  <Rocket className="w-4 h-4 mr-2" /> Deploy Pipeline
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2 mb-2">
                <Zap className="w-3.5 h-3.5" /> HTTP Request Tester
              </div>
              <div className="flex items-center gap-2">
                <Select value={method} onValueChange={setMethod}>
                  <SelectTrigger className="w-28 h-10 bg-white border-slate-200 font-mono text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GET">GET</SelectItem>
                    <SelectItem value="POST">POST</SelectItem>
                    <SelectItem value="PUT">PUT</SelectItem>
                    <SelectItem value="DELETE">DELETE</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  defaultValue="http://localhost:8090"
                  className="w-48 h-10 bg-white border-slate-200 font-mono text-sm shrink-0"
                />
                <Input
                  defaultValue="/health"
                  className="flex-1 h-10 bg-white border-slate-200 font-mono text-sm"
                />
                <Button className="bg-emerald-700 hover:bg-emerald-800 text-white shrink-0">
                  <Send className="w-4 h-4 mr-2" /> Send
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="shadow-sm">
          <CardContent className="py-16 text-center text-sm text-slate-400">
            {TABS.find((t) => t.id === tab)?.label} will appear here.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
