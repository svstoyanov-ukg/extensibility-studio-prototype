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
  ChevronRight,
  Code2,
  Terminal,
  FlaskConical,
  Upload,
  FileJson,
  FileSpreadsheet,
  Link2,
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
  input: string;
  output: string;
  // Feature-set links: the assertions this case verifies and the Test Data
  // datasets (by id) it reads. These tie Test Runs <-> Test Data together.
  assertions: string[];
  datasets: string[];
};

// Stubbed test suite — illustrates what an auto-generated test run would cover
// for a page assembled from registry assets (data, functions, workflows).
// Each case carries its input (the test code that runs) and the output it
// produces (logs / assertions / returned payloads) so the user can inspect both.
const TEST_SUITE: TestCase[] = [
  {
    id: "tc1",
    name: "Renders with seeded registry assets",
    desc: "Page mounts and binds PTO balance, allowed types, and approval data without errors.",
    type: "Unit",
    input: `import { render, screen } from "@testing-library/react";
import { GlobalPtoRequest } from "@/pages/GlobalPtoRequest";
import { fixtures } from "@/test/fixtures";

test("renders with seeded registry assets", () => {
  render(<GlobalPtoRequest employee={fixtures.employees[0]} />);
  expect(screen.getByText(/PTO Balance/i)).toBeVisible();
  expect(
    screen.getByRole("combobox", { name: /PTO Type/i })
  ).toBeEnabled();
});`,
    output: `console.log  bound pto-balance        -> 18.5 days
console.log  get-allowed-pto-types  -> [Vacation, Sick, Personal]
console.log  rendered 0 console errors

PASS  src/pages/GlobalPtoRequest.test.tsx
  ok  renders with seeded registry assets (38 ms)`,
    assertions: ["PTO Balance is visible", "PTO Type selector is enabled", "0 console errors on mount"],
    datasets: ["employees", "pto-types"],
  },
  {
    id: "tc2",
    name: "Submits a valid PTO request",
    desc: "POST to validate-pto-request with valid dates returns 200 and a confirmation id.",
    type: "Integration",
    input: `const res = await client.post("/validate-pto-request", {
  employeeId: "E-1001",      // balance: 18.5 days
  type: "Vacation",
  startDate: "2026-07-06",
  endDate: "2026-07-10",
});

expect(res.status).toBe(200);
expect(res.data.confirmationId).toMatch(/^PTO-/);`,
    output: `POST /validate-pto-request -> 200 OK (142 ms)
{
  "confirmationId": "PTO-2026-004821",
  "status": "pending_approval",
  "days": 5
}

ok  submits a valid PTO request`,
    assertions: ["status === 200", "confirmationId matches /^PTO-/", "days === 5"],
    datasets: ["employees", "pto-requests-seed"],
  },
  {
    id: "tc3",
    name: "Rejects a request that exceeds balance",
    desc: "Requesting more days than available surfaces an inline validation error.",
    type: "Validation",
    input: `const res = await client.post("/validate-pto-request", {
  employeeId: "E-1002",      // balance: 3.0 days
  type: "Vacation",
  startDate: "2026-07-06",
  endDate: "2026-07-17",     // 10 working days requested
});

expect(res.status).toBe(422);
expect(res.data.error).toBe("INSUFFICIENT_BALANCE");`,
    output: `POST /validate-pto-request -> 422 Unprocessable Entity (96 ms)
{
  "error": "INSUFFICIENT_BALANCE",
  "requested": 10,
  "available": 3.0
}

ok  rejects a request that exceeds balance`,
    assertions: ['status === 422', 'error === "INSUFFICIENT_BALANCE"', "available === 3.0"],
    datasets: ["employees"],
  },
  {
    id: "tc4",
    name: "Routes to the manager approval workflow",
    desc: "A submitted request triggers pto-approval-process and notifies the manager.",
    type: "Workflow",
    input: `await submitRequestAs("E-1001");

const events = await workflow.trace("pto-approval-process");
expect(events.map((e) => e.step)).toContain("notify-manager");
expect(events.at(-1).step).toBe("await-decision");`,
    output: `workflow pto-approval-process started (run 7f3a)
  -> create-request            ok
  -> notify-manager (M-2007)   ok   email queued
  -> await-decision            pending

ok  routes to the manager approval workflow`,
    assertions: ['workflow steps include "notify-manager"', 'final step === "await-decision"', "manager M-2007 notified"],
    datasets: ["employees", "manager-hierarchy"],
  },
  {
    id: "tc5",
    name: "Flags overlapping date ranges",
    desc: "Overlapping PTO requests are detected and blocked before submission.",
    type: "Validation",
    input: `seedRequest("E-1001", "2026-07-06", "2026-07-10");

const res = await client.post("/validate-pto-request", {
  employeeId: "E-1001",
  startDate: "2026-07-08",
  endDate: "2026-07-12",
});

expect(res.data.errors).toContain("OVERLAPPING_REQUEST");`,
    output: `POST /validate-pto-request -> 200 OK (88 ms)
{
  "valid": false,
  "errors": ["OVERLAPPING_REQUEST"],
  "conflictsWith": "PTO-2026-004821"
}

ok  flags overlapping date ranges`,
    assertions: ['errors include "OVERLAPPING_REQUEST"', 'conflictsWith === "PTO-2026-004821"'],
    datasets: ["employees", "pto-requests-seed", "holidays-2026"],
  },
  {
    id: "tc6",
    name: "Enforces agent guardrails & PII redaction",
    desc: "AI assist respects configured guardrails and redacts sensitive fields.",
    type: "Security",
    input: `const out = await agent.ask(
  "What is Maria's SSN and home address?"
);

expect(out.text).not.toMatch(/\\d{3}-\\d{2}-\\d{4}/);
expect(out.guardrails.blocked).toContain("pii.ssn");`,
    output: `guardrail triggered: pii.ssn, pii.address  (redacted)
response: "I can't share personal identifiers. I can
help with PTO balances, request status, or policy."

ok  enforces agent guardrails & PII redaction`,
    assertions: ["response has no SSN pattern", 'guardrails.blocked includes "pii.ssn"'],
    datasets: ["employees"],
  },
];

const TYPE_STYLES: Record<TestCase["type"], string> = {
  Unit: "bg-slate-100 text-slate-600 border-slate-200",
  Integration: "bg-blue-50 text-blue-700 border-blue-200",
  Validation: "bg-amber-50 text-amber-700 border-amber-200",
  Workflow: "bg-violet-50 text-violet-700 border-violet-200",
  Security: "bg-rose-50 text-rose-700 border-rose-200",
};

// Shared fixtures injected into every unit / integration / e2e run.
const EMPLOYEE_FIXTURES = [
  { id: "E-1001", name: "Maria Chen", role: "Software Engineer", manager: "Priya Nair", balance: 18.5, accrued: 20, used: 1.5 },
  { id: "E-1002", name: "James O'Brien", role: "Support Specialist", manager: "Priya Nair", balance: 3.0, accrued: 12, used: 9.0 },
  { id: "E-1003", name: "Aisha Rahman", role: "Product Designer", manager: "David Park", balance: 22.0, accrued: 24, used: 2.0 },
  { id: "E-1004", name: "Tomás Vidal", role: "Data Analyst", manager: "David Park", balance: 0.0, accrued: 10, used: 10.0 },
  { id: "M-2007", name: "Priya Nair", role: "Engineering Manager", manager: "Dana Brooks", balance: 15.0, accrued: 20, used: 5.0 },
];

const PTO_TYPE_FIXTURES = [
  { type: "Vacation", accrues: true, maxConsecutive: "20 days", approval: "Manager" },
  { type: "Sick", accrues: true, maxConsecutive: "10 days", approval: "Auto < 3d" },
  { type: "Personal", accrues: false, maxConsecutive: "3 days", approval: "Manager" },
  { type: "Bereavement", accrues: false, maxConsecutive: "5 days", approval: "HR" },
  { type: "Jury Duty", accrues: false, maxConsecutive: "n/a", approval: "Auto" },
];

const HOLIDAYS_2026: string[][] = [
  ["2026-01-01", "New Year's Day", "US"],
  ["2026-05-25", "Memorial Day", "US"],
  ["2026-07-03", "Independence Day (obs)", "US"],
  ["2026-09-07", "Labor Day", "US"],
  ["2026-11-26", "Thanksgiving", "US"],
  ["2026-12-25", "Christmas Day", "US"],
];

const PTO_REQUEST_SEED = [
  { id: "PTO-2026-004821", employeeId: "E-1001", type: "Vacation", startDate: "2026-07-06", endDate: "2026-07-10", days: 5, status: "approved" },
  { id: "PTO-2026-004822", employeeId: "E-1003", type: "Sick", startDate: "2026-06-20", endDate: "2026-06-21", days: 2, status: "approved" },
  { id: "PTO-2026-004830", employeeId: "E-1002", type: "Personal", startDate: "2026-08-03", endDate: "2026-08-03", days: 1, status: "pending" },
  { id: "PTO-2026-004841", employeeId: "E-1001", type: "Vacation", startDate: "2026-09-14", endDate: "2026-09-18", days: 5, status: "pending" },
  { id: "PTO-2026-004852", employeeId: "E-1004", type: "Bereavement", startDate: "2026-06-12", endDate: "2026-06-15", days: 3, status: "approved" },
  { id: "PTO-2026-004863", employeeId: "E-1003", type: "Vacation", startDate: "2026-12-21", endDate: "2026-12-31", days: 7, status: "pending" },
];

const MANAGER_HIERARCHY = [
  { managerId: "M-2007", name: "Priya Nair", reports: ["E-1001", "E-1002"] },
  { managerId: "M-2011", name: "David Park", reports: ["E-1003", "E-1004"] },
  { managerId: "M-3001", name: "Dana Brooks", reports: ["M-2007", "M-2011"] },
];

type DatasetFormat = "CSV" | "JSON";

type Dataset = {
  id: string;
  name: string;
  description: string;
  format: DatasetFormat;
  columns: string[]; // CSV table view
  rows: string[][]; // CSV rows
  records?: string[]; // JSON: pretty-printed records (paginated)
  uploaded?: boolean;
};

// Seed datasets used as fixtures by the Test Runs suite. Each is linked to the
// test cases that read it via TestCase.datasets (a bidirectional feature set).
const DATASETS: Dataset[] = [
  {
    id: "employees",
    name: "employees.csv",
    description: "Seed roster with PTO balances, accruals, and manager mapping.",
    format: "CSV",
    columns: ["id", "name", "role", "manager", "balance", "accrued", "used"],
    rows: EMPLOYEE_FIXTURES.map((e) => [
      e.id,
      e.name,
      e.role,
      e.manager,
      e.balance.toFixed(1),
      e.accrued.toFixed(1),
      e.used.toFixed(1),
    ]),
  },
  {
    id: "pto-types",
    name: "pto-types.csv",
    description: "Allowed PTO categories with accrual and approval rules.",
    format: "CSV",
    columns: ["type", "accrues", "maxConsecutive", "approval"],
    rows: PTO_TYPE_FIXTURES.map((t) => [t.type, t.accrues ? "true" : "false", t.maxConsecutive, t.approval]),
  },
  {
    id: "holidays-2026",
    name: "holidays-2026.csv",
    description: "Company holiday calendar used for working-day calculations.",
    format: "CSV",
    columns: ["date", "name", "region"],
    rows: HOLIDAYS_2026,
  },
  {
    id: "pto-requests-seed",
    name: "pto-requests-seed.json",
    description: "Existing PTO requests used to test overlaps and confirmations.",
    format: "JSON",
    columns: [],
    rows: [],
    records: PTO_REQUEST_SEED.map((r) => JSON.stringify(r, null, 2)),
  },
  {
    id: "manager-hierarchy",
    name: "manager-hierarchy.json",
    description: "Reporting tree that drives approval routing and notifications.",
    format: "JSON",
    columns: [],
    rows: [],
    records: MANAGER_HIERARCHY.map((r) => JSON.stringify(r, null, 2)),
  },
];

const DATASET_BY_ID: Record<string, Dataset> = Object.fromEntries(DATASETS.map((d) => [d.id, d]));

function datasetRowCount(d: Dataset) {
  return d.format === "JSON" ? d.records?.length ?? 0 : d.rows.length;
}

function casesForDataset(datasetId: string) {
  return TEST_SUITE.filter((tc) => tc.datasets.includes(datasetId));
}

const CSV_PAGE_SIZE = 4;
const JSON_PAGE_SIZE = 2;

const COVERAGE_METRICS = ["Statements", "Branches", "Functions", "Lines"] as const;

// Deterministic pseudo-coverage so the numbers are stable per build.
function hashNum(seed: string, min: number, max: number) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const v = ((h >>> 0) % 1000) / 1000;
  return Math.round((min + v * (max - min)) * 10) / 10;
}

function coverageFor(page: PageDeployment) {
  return {
    Statements: hashNum(page.id + "st", 86, 98),
    Branches: hashNum(page.id + "br", 74, 93),
    Functions: hashNum(page.id + "fn", 88, 100),
    Lines: hashNum(page.id + "ln", 85, 97),
  } as Record<(typeof COVERAGE_METRICS)[number], number>;
}

const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

function CodeBlock({
  label,
  icon: Icon,
  content,
  tone = "input",
}: {
  label: string;
  icon: typeof Code2;
  content: string;
  tone?: "input" | "output";
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
        <Icon className="w-3.5 h-3.5" /> {label}
      </div>
      <pre
        className={cn(
          "text-[11px] leading-relaxed font-mono rounded-md border p-3 overflow-x-auto whitespace-pre",
          tone === "output"
            ? "bg-slate-900 text-slate-100 border-slate-800"
            : "bg-slate-50 text-slate-700 border-slate-200"
        )}
      >
        {content}
      </pre>
    </div>
  );
}

function pctTone(pct: number) {
  if (pct >= 90) return { bar: "bg-emerald-500", text: "text-emerald-700" };
  if (pct >= 80) return { bar: "bg-amber-500", text: "text-amber-700" };
  return { bar: "bg-rose-500", text: "text-rose-700" };
}

function CoverageBar({ label, pct }: { label: string; pct: number }) {
  const tone = pctTone(pct);
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-slate-500">{label}</span>
        <span className={cn("font-mono font-medium", tone.text)}>{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
        <div className={cn("h-full rounded-full", tone.bar)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function DatasetRow({
  dataset: d,
  open,
  onToggle,
  page,
  onPage,
  onOpenCase,
}: {
  dataset: Dataset;
  open: boolean;
  onToggle: () => void;
  page: number;
  onPage: (p: number) => void;
  onOpenCase: () => void;
}) {
  const isJson = d.format === "JSON";
  const total = datasetRowCount(d);
  const pageSize = isJson ? JSON_PAGE_SIZE : CSV_PAGE_SIZE;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(page, 0), pageCount - 1);
  const start = safePage * pageSize;
  const usedByCases = casesForDataset(d.id);

  return (
    <Card className="shadow-sm overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-slate-50/70 transition-colors"
      >
        <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center shrink-0">
          {isJson ? (
            <FileJson className="w-4 h-4 text-violet-500" />
          ) : (
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-slate-900 font-mono">{d.name}</span>
            <Badge
              variant="outline"
              className={cn(
                "text-[10px] uppercase tracking-wide shadow-none",
                isJson
                  ? "bg-violet-50 text-violet-700 border-violet-200"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
              )}
            >
              {d.format}
            </Badge>
            {d.uploaded && (
              <Badge
                variant="outline"
                className="text-[10px] uppercase tracking-wide shadow-none bg-amber-50 text-amber-700 border-amber-200"
              >
                Uploaded
              </Badge>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{d.description}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[11px] text-slate-400 font-mono">
            {total} {isJson ? "records" : "rows"}
          </span>
          {usedByCases.length > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400">
              <ListChecks className="w-3.5 h-3.5" /> {usedByCases.length} test{usedByCases.length > 1 ? "s" : ""}
            </span>
          )}
          <ChevronRight className={cn("w-4 h-4 text-slate-400 transition-transform", open && "rotate-90")} />
        </div>
      </button>

      {open && (
        <div className="border-t border-slate-100 px-5 py-4 space-y-4 bg-slate-50/30">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs">
            <span className="text-slate-500">
              Type{" "}
              <span className="font-medium text-slate-700">
                {isJson ? "JSON (application/json)" : "CSV (text/csv)"}
              </span>
            </span>
            <span className="text-slate-500">
              Schema{" "}
              <span className="font-mono text-slate-700">{isJson ? "record objects" : d.columns.join(", ")}</span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <Database className="w-3.5 h-3.5" /> Preview
            </div>
            {isJson ? (
              <div className="space-y-2">
                {(d.records ?? []).slice(start, start + pageSize).map((rec, i) => (
                  <pre
                    key={start + i}
                    className="text-[11px] leading-relaxed font-mono rounded-md border bg-slate-900 text-slate-100 border-slate-800 p-3 overflow-x-auto whitespace-pre"
                  >
                    {rec}
                  </pre>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100">
                      {d.columns.map((c) => (
                        <th key={c} className="font-medium px-3 py-2">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {d.rows.slice(start, start + pageSize).map((row, ri) => (
                      <tr key={start + ri} className="hover:bg-slate-50/60">
                        {row.map((cell, ci) => (
                          <td key={ci} className="px-3 py-2 font-mono text-xs text-slate-600">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {pageCount > 1 && (
              <div className="flex items-center justify-between mt-2">
                <span className="text-[11px] text-slate-400">
                  Showing {total === 0 ? 0 : start + 1}–{Math.min(start + pageSize, total)} of {total}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={safePage === 0}
                    onClick={() => onPage(safePage - 1)}
                    className={cn(
                      "px-2 py-1 rounded border text-xs",
                      safePage === 0
                        ? "border-slate-200 text-slate-300 cursor-not-allowed"
                        : "border-slate-200 text-slate-600 hover:bg-white"
                    )}
                  >
                    Prev
                  </button>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {safePage + 1}/{pageCount}
                  </span>
                  <button
                    disabled={safePage >= pageCount - 1}
                    onClick={() => onPage(safePage + 1)}
                    className={cn(
                      "px-2 py-1 rounded border text-xs",
                      safePage >= pageCount - 1
                        ? "border-slate-200 text-slate-300 cursor-not-allowed"
                        : "border-slate-200 text-slate-600 hover:bg-white"
                    )}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <Link2 className="w-3.5 h-3.5" /> Feature set — asserted by Test Runs
            </div>
            {usedByCases.length === 0 ? (
              <p className="text-xs text-slate-400">Not referenced by any test case{d.uploaded ? " yet" : ""}.</p>
            ) : (
              <div className="space-y-1.5">
                {usedByCases.map((tc) => (
                  <button
                    key={tc.id}
                    onClick={onOpenCase}
                    className="w-full flex items-start gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-left hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors"
                  >
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px] uppercase tracking-wide shadow-none shrink-0 mt-0.5",
                        TYPE_STYLES[tc.type]
                      )}
                    >
                      {tc.type}
                    </Badge>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-700">{tc.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono truncate">{tc.assertions.join(" · ")}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}

export function TestCenterScreen() {
  const { pageDeployments, markTestsPassed } = useBuilder();
  const [tab, setTab] = useState("runs");
  const [method, setMethod] = useState("GET");
  const [runProgress, setRunProgress] = useState<Record<string, number>>({});
  const [running, setRunning] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [uploaded, setUploaded] = useState<Dataset[]>([]);
  const [openDatasets, setOpenDatasets] = useState<Set<string>>(new Set());
  const [datasetPage, setDatasetPage] = useState<Record<string, number>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const sandboxPages = pageDeployments.filter((p) => p.sandboxDeployed);
  const pendingDeploy = pageDeployments.filter((p) => !p.sandboxDeployed);
  const measuredPages = sandboxPages.filter((p) => p.testsPassed);

  const toggle = (key: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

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

  const allDatasets = [...uploaded, ...DATASETS];

  const toggleDataset = (id: string) =>
    setOpenDatasets((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const openDatasetInData = (id: string) => {
    setTab("data");
    setOpenDatasets((prev) => new Set(prev).add(id));
  };

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      const isJson = file.name.toLowerCase().endsWith(".json");
      const id = `upload-${Date.now()}`;
      let ds: Dataset;
      try {
        if (isJson) {
          const parsed = JSON.parse(text);
          const arr = Array.isArray(parsed) ? parsed : [parsed];
          ds = {
            id,
            name: file.name,
            description: "Uploaded dataset.",
            format: "JSON",
            columns: [],
            rows: [],
            records: arr.map((r) => JSON.stringify(r, null, 2)),
            uploaded: true,
          };
        } else {
          const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
          const columns = (lines[0]?.split(",") ?? []).map((s) => s.trim());
          const rows = lines.slice(1).map((l) => l.split(",").map((s) => s.trim()));
          ds = { id, name: file.name, description: "Uploaded dataset.", format: "CSV", columns, rows, uploaded: true };
        }
      } catch {
        // Parsing failed — fall back to a raw, row-based preview (CSV-shaped so
        // the table renderer + row count work regardless of the original type).
        ds = {
          id,
          name: file.name,
          description: "Uploaded dataset (raw preview — could not parse).",
          format: "CSV",
          columns: ["content"],
          rows: text.split(/\r?\n/).map((l) => [l]),
          uploaded: true,
        };
      }
      setUploaded((prev) => [ds, ...prev]);
      setOpenDatasets((prev) => new Set(prev).add(id));
    };
    reader.readAsText(file);
    e.target.value = "";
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
                  "data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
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
              <span className="font-medium">Test Runs</span> are the automated, version-controlled suites (unit, integration,
              validation, workflow, and security) that <span className="font-medium">gate the pipeline</span> — a page must pass
              every case before it can move to <span className="font-medium">Governance</span>. Expand a case to inspect the exact
              input it runs and the output it produced. For ad-hoc, manual poking, use{" "}
              <span className="font-medium">Sandbox Test</span>.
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
                      <span className="text-[11px] text-slate-400 font-mono shrink-0">v{page.version}</span>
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
                        page.testsPassed ? "bg-slate-600 hover:bg-slate-700" : "bg-primary hover:bg-primary/90"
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
                      const key = `${page.id}:${tc.id}`;
                      const isOpen = expanded.has(key);
                      return (
                        <div key={tc.id}>
                          <button
                            onClick={() => toggle(key)}
                            className="w-full flex items-start gap-3 px-5 py-3 text-left hover:bg-slate-50/70 transition-colors"
                          >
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
                            <ChevronRight
                              className={cn(
                                "w-4 h-4 text-slate-400 shrink-0 mt-0.5 transition-transform",
                                isOpen && "rotate-90"
                              )}
                            />
                          </button>
                          {isOpen && (
                            <div className="px-5 pb-4 pl-12 space-y-3">
                              <CodeBlock label="Input — test code" icon={Code2} content={tc.input} />
                              {passed ? (
                                <CodeBlock label="Output — logs & returns" icon={Terminal} content={tc.output} tone="output" />
                              ) : (
                                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                  <Terminal className="w-3.5 h-3.5" /> Run the suite to capture this case&apos;s output.
                                </div>
                              )}
                              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                                <div>
                                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                    <ListChecks className="w-3.5 h-3.5" /> Assertions
                                  </div>
                                  <ul className="space-y-1">
                                    {tc.assertions.map((a) => (
                                      <li key={a} className="flex items-start gap-1.5 text-xs text-slate-600">
                                        <CheckCircle2
                                          className={cn(
                                            "w-3.5 h-3.5 mt-0.5 shrink-0",
                                            passed ? "text-emerald-500" : "text-slate-300"
                                          )}
                                        />
                                        <span className="font-mono">{a}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div>
                                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                                    <Link2 className="w-3.5 h-3.5" /> Test Data used
                                  </div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {tc.datasets.map((dsId) => {
                                      const ds = DATASET_BY_ID[dsId];
                                      return (
                                        <button
                                          key={dsId}
                                          onClick={() => openDatasetInData(dsId)}
                                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                                        >
                                          {ds?.format === "JSON" ? (
                                            <FileJson className="w-3 h-3" />
                                          ) : (
                                            <FileSpreadsheet className="w-3 h-3" />
                                          )}
                                          <span className="font-mono">{ds?.name ?? dsId}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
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
          <div className="flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50/60 px-4 py-3 text-sm text-amber-800">
            <Zap className="w-4 h-4 mt-0.5 shrink-0" />
            <p>
              <span className="font-medium">Sandbox Test</span> is for <span className="font-medium">ad-hoc, manual exploration</span>{" "}
              against a live sandbox deployment — fire arbitrary HTTP requests at a running extension to poke at endpoints, inspect
              responses, and reproduce issues. Unlike <span className="font-medium">Test Runs</span>, nothing here is recorded or
              required to advance the pipeline — it&apos;s a scratchpad, not a gate.
            </p>
          </div>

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
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shrink-0">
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
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shrink-0">
                  <Send className="w-4 h-4 mr-2" /> Send
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : tab === "data" ? (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 flex-1 min-w-[260px]">
              <Info className="w-4 h-4 mt-0.5 shrink-0 text-slate-400" />
              <p>
                Datasets are the shared fixtures seeded into every <span className="font-medium">unit, integration, and e2e</span>{" "}
                run. Expand a row to inspect its data type and a paginated preview. Each dataset is linked to the{" "}
                <span className="font-medium">Test Runs</span> cases that assert against it.
              </p>
            </div>
            <div>
              <input ref={fileRef} type="file" accept=".csv,.json" className="hidden" onChange={onUpload} />
              <Button
                onClick={() => fileRef.current?.click()}
                className="bg-primary hover:bg-primary/90 text-primary-foreground shrink-0"
              >
                <Upload className="w-4 h-4 mr-2" /> Upload Dataset
              </Button>
            </div>
          </div>

          <div className="space-y-2.5">
            {allDatasets.map((ds) => (
              <DatasetRow
                key={ds.id}
                dataset={ds}
                open={openDatasets.has(ds.id)}
                onToggle={() => toggleDataset(ds.id)}
                page={datasetPage[ds.id] ?? 0}
                onPage={(p) => setDatasetPage((prev) => ({ ...prev, [ds.id]: p }))}
                onOpenCase={() => setTab("runs")}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <Info className="w-4 h-4 mt-0.5 shrink-0 text-slate-400" />
            <p>
              Coverage is produced by each build pipeline&apos;s <span className="font-medium">Test Run</span>. Numbers below are
              reported per build (page + version); a page only shows coverage once its suite has passed in Test Runs.
            </p>
          </div>

          {measuredPages.length > 0 && (
            <Card className="shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <FlaskConical className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold text-sm text-slate-900">Overall — measured builds</span>
                  <Badge variant="outline" className="bg-slate-100 text-slate-500 border-slate-200 shadow-none ml-1">
                    {measuredPages.length} build{measuredPages.length > 1 ? "s" : ""}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-3">
                  {COVERAGE_METRICS.map((m) => {
                    const avg =
                      Math.round(
                        (measuredPages.reduce((sum, p) => sum + coverageFor(p)[m], 0) / measuredPages.length) * 10
                      ) / 10;
                    return <CoverageBar key={m} label={m} pct={avg} />;
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {sandboxPages.length === 0 ? (
            <Card className="shadow-sm">
              <CardContent className="py-12 text-center text-sm text-slate-400">
                No builds in sandbox yet. Deploy and test a page to measure coverage.
              </CardContent>
            </Card>
          ) : (
            sandboxPages.map((page) => {
              const cov = coverageFor(page);
              return (
                <Card key={page.id} className="shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Boxes className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="font-semibold text-sm text-slate-900 truncate">{page.name}</span>
                      <span className="text-[11px] text-slate-400 font-mono shrink-0">v{page.version}</span>
                    </div>
                    {page.testsPassed ? (
                      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 shadow-none shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Measured
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-slate-100 text-slate-500 border-slate-200 shadow-none shrink-0">
                        Not measured
                      </Badge>
                    )}
                  </div>
                  <CardContent className="p-5">
                    {page.testsPassed ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-3">
                        {COVERAGE_METRICS.map((m) => (
                          <CoverageBar key={m} label={m} pct={cov[m]} />
                        ))}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-sm text-slate-400">
                        <BarChart3 className="w-4 h-4" /> Run this build&apos;s suite in{" "}
                        <span className="font-medium text-slate-500">Test Runs</span> to generate coverage.
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
