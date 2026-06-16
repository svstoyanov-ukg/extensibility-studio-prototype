import { useMemo, useState } from "react";
import { useBuilder } from "./BuilderContext";
import { plainName } from "./mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  ShieldCheck,
  FlaskConical,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowRight,
  User,
  UsersRound,
  Building2,
  ArrowRightLeft,
  Database,
  ListChecks,
  CircleDot,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Test fixtures — safe sample data, never live records                */
/* ------------------------------------------------------------------ */

type Outcome = "pass" | "warn" | "block";

type Scenario = {
  id: string;
  person: string;
  initials: string;
  location: string;
  manager: string;
  balance: number; // days available
  // pre-filled request the scenario exercises
  leaveType: string;
  days: number;
  // what this scenario is designed to prove
  intent: string;
  expected: Outcome;
};

const SCENARIOS: Scenario[] = [
  {
    id: "happy",
    person: "Maria Lopez",
    initials: "ML",
    location: "Austin, TX",
    manager: "Anh Nguyen",
    balance: 14,
    leaveType: "Vacation",
    days: 5,
    intent: "Everything within policy — the request should sail through.",
    expected: "pass",
  },
  {
    id: "over",
    person: "Priya Shah",
    initials: "PS",
    location: "London, UK",
    manager: "Maya Patel",
    balance: 3,
    leaveType: "Vacation",
    days: 8,
    intent: "Asks for more days than the balance — your balance check should block it.",
    expected: "block",
  },
  {
    id: "overlap",
    person: "James Okafor",
    initials: "JO",
    location: "Austin, TX",
    manager: "Anh Nguyen",
    balance: 10,
    leaveType: "Sick",
    days: 2,
    intent: "Dates overlap a request already in flight — should be flagged, not silently accepted.",
    expected: "warn",
  },
  {
    id: "newhire",
    person: "Dana Cole (new hire)",
    initials: "DC",
    location: "Remote",
    manager: "Jordan Carter",
    balance: 0,
    leaveType: "Vacation",
    days: 1,
    intent: "No balance accrued yet — edge case that should be blocked with a clear reason.",
    expected: "block",
  },
];

const LEAVE_TYPES = ["Vacation", "Sick", "Personal", "Bereavement"];

type Role = "employee" | "manager" | "admin";

const ROLES: { id: Role; label: string; icon: typeof User }[] = [
  { id: "employee", label: "Employee", icon: User },
  { id: "manager", label: "Manager", icon: UsersRound },
  { id: "admin", label: "Admin / HR", icon: Building2 },
];

// Each journey step names the building block(s) it exercises so the maker sees
// the page's real wiring fire as they test — not an abstract progress bar.
type JourneyKey = "submitted" | "validated" | "routed" | "decided" | "writeback";

const JOURNEY: { key: JourneyKey; label: string; assetId: string }[] = [
  { key: "submitted", label: "Request submitted", assetId: "pto-request" },
  { key: "validated", label: "Balance & policy checked", assetId: "validate-pto-request" },
  { key: "routed", label: "Routed to manager", assetId: "pto-approval-process" },
  { key: "decided", label: "Manager decision", assetId: "pto-notify-manager" },
  { key: "writeback", label: "Written back to UKG Pro", assetId: "pto-request" },
];

/* ------------------------------------------------------------------ */
/* Run log                                                             */
/* ------------------------------------------------------------------ */

type LogKind = "call" | "governance" | "result";

type LogEntry = {
  id: string;
  kind: LogKind;
  outcome: Outcome;
  title: string;
  detail: string;
  // mock function/API call signature, when this entry represents a block firing
  call?: string;
};

let logSeq = 0;
const nextId = () => `log-${++logSeq}`;

/* ------------------------------------------------------------------ */
/* Small presentational helpers                                        */
/* ------------------------------------------------------------------ */

const OUTCOME_STYLES: Record<Outcome, { icon: typeof CheckCircle2; chip: string; dot: string }> = {
  pass: { icon: CheckCircle2, chip: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "text-emerald-500" },
  warn: { icon: AlertTriangle, chip: "bg-amber-50 text-amber-800 border-amber-200", dot: "text-amber-500" },
  block: { icon: XCircle, chip: "bg-rose-50 text-rose-700 border-rose-200", dot: "text-rose-500" },
};

function GovChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#005151]/15 bg-[#005151]/5 px-2.5 py-1 text-[11px] font-medium text-[#005151]">
      <ShieldCheck className="w-3.5 h-3.5" />
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Stage                                                               */
/* ------------------------------------------------------------------ */

export function StageTest() {
  const { labels, colors, selectedAssetIds, selectedAssets, recordTestRun } = useBuilder();

  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id);
  const scenario = useMemo(
    () => SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0],
    [scenarioId]
  );

  const [role, setRole] = useState<Role>("employee");
  const [liveTenant, setLiveTenant] = useState(false);

  // editable request (seeded from the scenario, the maker can tweak it)
  const [leaveType, setLeaveType] = useState(scenario.leaveType);
  const [days, setDays] = useState<number>(scenario.days);

  const [log, setLog] = useState<LogEntry[]>([]);
  const [progress, setProgress] = useState<Record<JourneyKey, boolean>>({
    submitted: false,
    validated: false,
    routed: false,
    decided: false,
    writeback: false,
  });
  const [phase, setPhase] = useState<"idle" | "awaiting-manager" | "approved" | "denied" | "blocked">(
    "idle"
  );

  // Whether the wiring required for a full run is actually on the page.
  const hasValidation = selectedAssetIds.includes("validate-pto-request");
  const hasApproval = selectedAssetIds.includes("pto-approval-process");

  const resetRun = () => {
    setLog([]);
    setProgress({ submitted: false, validated: false, routed: false, decided: false, writeback: false });
    setPhase("idle");
  };

  const onScenarioChange = (id: string) => {
    const next = SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
    setScenarioId(id);
    setLeaveType(next.leaveType);
    setDays(next.days);
    resetRun();
  };

  const pushLog = (entries: Omit<LogEntry, "id">[]) =>
    setLog((prev) => [...prev, ...entries.map((e) => ({ ...e, id: nextId() }))]);

  // Derive the validation outcome from the *current* (editable) request, so
  // tweaking days re-decides the result — this is a real check, not a script.
  const decideOutcome = (): Outcome => {
    if (hasValidation && days > scenario.balance) return "block";
    if (scenario.id === "overlap") return "warn";
    return "pass";
  };

  const runSubmit = () => {
    resetRun();
    const outcome = decideOutcome();
    // Record the scenario's core expectation against what actually happened, so
    // the Review & publish stage can report honest, evidence-based test coverage.
    const met = scenario.expected === "block" ? outcome === "block" : outcome !== "block";
    recordTestRun(scenario.id, met, SCENARIOS.length);
    const env = liveTenant ? "sandbox tenant (dev)" : "sample data";

    const entries: Omit<LogEntry, "id">[] = [
      {
        kind: "call",
        outcome: "pass",
        title: "Saved the request",
        detail: `Created a draft time-off record for ${scenario.person} using ${env}. No live employee record is touched.`,
        call: `pto-request.create({ employee: "${scenario.initials}", type: "${leaveType}", days: ${days} })`,
      },
      {
        kind: "governance",
        outcome: "pass",
        title: "Data contract OK",
        detail: "The fields this page sends match the Time-off requests data contract — an upgrade can't silently break it.",
      },
    ];

    if (hasValidation) {
      if (outcome === "block") {
        entries.push({
          kind: "call",
          outcome: "block",
          title: "Balance check blocked the request",
          detail: `Requested ${days} day${days === 1 ? "" : "s"} but ${scenario.person} has ${scenario.balance} available. The page shows the employee why instead of failing silently.`,
          call: `validate-pto-request.check({ requested: ${days}, balance: ${scenario.balance} }) → blocked`,
        });
      } else if (outcome === "warn") {
        entries.push({
          kind: "call",
          outcome: "warn",
          title: "Balance check raised a flag",
          detail: "These dates overlap a request already in flight. The employee is asked to adjust before continuing.",
          call: `validate-pto-request.check({ overlap: true }) → flagged`,
        });
      } else {
        entries.push({
          kind: "call",
          outcome: "pass",
          title: "Balance check passed",
          detail: `${days} of ${scenario.balance} available days — within policy.`,
          call: `validate-pto-request.check({ requested: ${days}, balance: ${scenario.balance} }) → ok`,
        });
      }
    } else {
      entries.push({
        kind: "result",
        outcome: "warn",
        title: "No balance check on this page",
        detail: "Add the “Balance check” block in the Set-up step if you want over-balance requests blocked automatically.",
      });
    }

    if (outcome === "block") {
      setProgress((p) => ({ ...p, submitted: true, validated: true }));
      setPhase("blocked");
      pushLog(entries);
      return;
    }

    // happy / warn paths route onward to a manager
    entries.push({
      kind: "call",
      outcome: "pass",
      title: hasApproval ? "Routed to the manager" : "Ready to route",
      detail: hasApproval
        ? `Sent to ${scenario.manager} for approval and notified them. Switch to the Manager role above to act on it.`
        : "Add the “Approval routing” block to send this to a manager automatically.",
      call: hasApproval
        ? `pto-approval-process.route({ to: "${scenario.manager}" })`
        : undefined,
    });
    entries.push({
      kind: "governance",
      outcome: "pass",
      title: "Permissions verified",
      detail: `${scenario.person} is allowed to submit, and ${scenario.manager} is allowed to approve. Nobody else can see this request.`,
    });

    setProgress((p) => ({ ...p, submitted: true, validated: true, routed: hasApproval }));
    setPhase(hasApproval ? "awaiting-manager" : "approved");
    pushLog(entries);
    if (hasApproval) setRole("manager");
  };

  const decide = (approved: boolean) => {
    pushLog([
      {
        kind: "call",
        outcome: approved ? "pass" : "block",
        title: approved ? "Manager approved" : "Manager declined",
        detail: approved
          ? `${scenario.manager} approved the request and the employee was notified.`
          : `${scenario.manager} declined the request. The employee is told why and nothing is written to UKG Pro.`,
        call: `pto-notify-manager.notify({ decision: "${approved ? "approved" : "declined"}" })`,
      },
    ]);
    setProgress((p) => ({ ...p, decided: true }));
    if (approved) {
      pushLog([
        {
          kind: "call",
          outcome: "pass",
          title: "Written back to UKG Pro",
          detail: liveTenant
            ? "Recorded against the dev tenant only — production data is never touched in test mode."
            : "Simulated write to UKG Pro · Time-off requests. In a real run this is the only step that changes a system of record, and it's reversible.",
          call: `pto-request.commit({ status: "approved" })`,
        },
        {
          kind: "governance",
          outcome: "pass",
          title: "Audit entry recorded",
          detail: "Who tested, with which data, and the result — captured for the page's history. Test runs are labelled so they never mix with real activity.",
        },
      ]);
      setProgress((p) => ({ ...p, writeback: true }));
      setPhase("approved");
      setRole("admin");
    } else {
      setPhase("denied");
    }
  };

  const outcomeForBanner = decideOutcome();
  const expectationMet =
    phase !== "idle" &&
    ((scenario.expected === "block" && phase === "blocked") ||
      (scenario.expected !== "block" && phase !== "blocked"));

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Try it before you publish</h2>
          <p className="text-slate-500 mt-1 max-w-2xl">
            Run your page the way your people will — with safe sample data. Submit, route, approve, and watch
            every building block fire. Nothing here touches live systems.
          </p>
        </div>
      </div>

      {/* Safety + governance banner */}
      <div className="rounded-xl border border-[#005151]/15 bg-gradient-to-r from-[#005151]/[0.04] to-transparent px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#005151]/10 flex items-center justify-center shrink-0">
              <FlaskConical className="w-4 h-4 text-[#005151]" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-800">
                Safe test mode {liveTenant ? "· sandbox tenant (dev)" : "· sample data"}
              </div>
              <div className="text-xs text-slate-500">
                {liveTenant
                  ? "Reads and writes hit an isolated dev tenant. Production records stay untouched."
                  : "Uses made-up people and balances. No real employee data is read or written."}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2">
              <GovChip>Data contract</GovChip>
              <GovChip>Permissions</GovChip>
              <GovChip>Upgrade-safe</GovChip>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
              <span>Sample</span>
              <Switch checked={liveTenant} onCheckedChange={(v) => { setLiveTenant(v); resetRun(); }} />
              <span>Dev tenant</span>
            </label>
          </div>
        </div>
      </div>

      {/* Workbench: controls · preview · inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="lg:col-span-3 space-y-4">
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-semibold">Test scenario</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              <Select value={scenarioId} onValueChange={onScenarioChange}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SCENARIOS.map((s) => {
                    const O = OUTCOME_STYLES[s.expected].icon;
                    return (
                      <SelectItem key={s.id} value={s.id}>
                        <span className="flex items-center gap-2">
                          <O className={cn("w-3.5 h-3.5", OUTCOME_STYLES[s.expected].dot)} />
                          {s.person}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <p className="text-xs text-slate-500 leading-relaxed">{scenario.intent}</p>

              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#005151] text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                    {scenario.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800 truncate">{scenario.person}</div>
                    <div className="text-[11px] text-slate-500 truncate">{scenario.location}</div>
                  </div>
                </div>
                <dl className="text-[11px] text-slate-600 space-y-1">
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Manager</dt>
                    <dd className="font-medium text-slate-700">{scenario.manager}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Days available</dt>
                    <dd className="font-medium text-slate-700 tabular-nums">{scenario.balance}</dd>
                  </div>
                </dl>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-semibold">Run as</CardTitle>
            </CardHeader>
            <CardContent className="pt-3">
              <div className="grid grid-cols-1 gap-1.5">
                {ROLES.map((r) => {
                  const Icon = r.icon;
                  const active = role === r.id;
                  return (
                    <button
                      key={r.id}
                      onClick={() => setRole(r.id)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors text-left",
                        active
                          ? "border-[#005151]/40 bg-[#005151]/5 text-[#005151]"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      )}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Live preview */}
        <div className="lg:col-span-5">
          <Card className="shadow-sm h-full">
            <CardHeader className="pb-3 border-b border-slate-100 flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Play className="w-4 h-4 text-[#005151]" /> Live preview · {ROLES.find((r) => r.id === role)?.label}
              </CardTitle>
              {phase !== "idle" && (
                <Button variant="ghost" size="sm" onClick={resetRun} className="text-slate-500 h-7 px-2">
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Reset
                </Button>
              )}
            </CardHeader>
            <CardContent className="pt-5">
              {role === "employee" && <EmployeeForm
                balanceLabel={labels.ptoBalance.text}
                typeLabel={labels.ptoType.text}
                submitLabel={labels.submitButton.text}
                primary={colors.primary}
                scenario={scenario}
                leaveType={leaveType}
                setLeaveType={setLeaveType}
                days={days}
                setDays={setDays}
                phase={phase}
                outcome={outcomeForBanner}
                onSubmit={runSubmit}
              />}

              {role === "manager" && <ManagerView
                scenario={scenario}
                leaveType={leaveType}
                days={days}
                phase={phase}
                onDecide={decide}
              />}

              {role === "admin" && <AdminView scenario={scenario} phase={phase} leaveType={leaveType} days={days} />}
            </CardContent>
          </Card>
        </div>

        {/* Inspector */}
        <div className="lg:col-span-4 space-y-4">
          {/* Journey */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-[#005151]" /> Submission journey
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <ol className="space-y-0">
                {JOURNEY.map((step, i) => {
                  const done = progress[step.key];
                  const asset = selectedAssets.find((a) => a.id === step.assetId);
                  const last = i === JOURNEY.length - 1;
                  return (
                    <li key={step.key} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span
                          className={cn(
                            "w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors",
                            done ? "bg-[#005151] text-white" : "bg-slate-100 text-slate-300 border border-slate-200"
                          )}
                        >
                          {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <CircleDot className="w-3.5 h-3.5" />}
                        </span>
                        {!last && <span className={cn("w-px flex-1 my-1", done ? "bg-[#005151]/30" : "bg-slate-200")} />}
                      </div>
                      <div className={cn("pb-4 min-w-0", last && "pb-0")}>
                        <div className={cn("text-sm font-medium leading-tight", done ? "text-slate-800" : "text-slate-400")}>
                          {step.label}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {asset ? plainName(asset) : "block not on this page"}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </CardContent>
          </Card>

          {/* Run log */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Database className="w-4 h-4 text-[#005151]" /> What happened
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-3">
              {log.length === 0 ? (
                <p className="text-sm text-slate-400 py-6 text-center">
                  Submit the form to see every block, check, and write fire here.
                </p>
              ) : (
                <ul className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                  {log.map((e) => {
                    const O = OUTCOME_STYLES[e.outcome].icon;
                    return (
                      <li key={e.id} className="flex gap-2.5">
                        <O className={cn("w-4 h-4 mt-0.5 shrink-0", OUTCOME_STYLES[e.outcome].dot)} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-slate-800">{e.title}</span>
                            {e.kind === "governance" && (
                              <Badge variant="outline" className="h-4 px-1.5 text-[10px] border-[#005151]/20 text-[#005151] bg-[#005151]/5">
                                governance
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 leading-snug">{e.detail}</p>
                          {e.call && (
                            <code className="mt-1 block text-[10.5px] text-slate-500 bg-slate-50 border border-slate-100 rounded px-1.5 py-0.5 font-mono truncate">
                              {e.call}
                            </code>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Result summary */}
          {phase !== "idle" && phase !== "awaiting-manager" && (
            <div
              className={cn(
                "rounded-xl border px-4 py-3 flex items-start gap-3",
                expectationMet ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"
              )}
            >
              <CheckCircle2 className={cn("w-5 h-5 mt-0.5 shrink-0", expectationMet ? "text-emerald-600" : "text-amber-600")} />
              <div>
                <div className="text-sm font-semibold text-slate-800">
                  {expectationMet ? "Behaved as expected" : "Worth a second look"}
                </div>
                <p className="text-xs text-slate-600">
                  {expectationMet
                    ? "This scenario did exactly what it should. When every scenario passes, you're ready to publish."
                    : "The outcome didn't match what this scenario expects — check the run log before publishing."}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Role views                                                          */
/* ------------------------------------------------------------------ */

function EmployeeForm({
  balanceLabel,
  typeLabel,
  submitLabel,
  primary,
  scenario,
  leaveType,
  setLeaveType,
  days,
  setDays,
  phase,
  outcome,
  onSubmit,
}: {
  balanceLabel: string;
  typeLabel: string;
  submitLabel: string;
  primary: string;
  scenario: Scenario;
  leaveType: string;
  setLeaveType: (v: string) => void;
  days: number;
  setDays: (v: number) => void;
  phase: string;
  outcome: Outcome;
  onSubmit: () => void;
}) {
  const submitted = phase !== "idle";
  const blocked = phase === "blocked";
  return (
    <div className="space-y-4">
      <div className="rounded-lg p-4 text-white" style={{ backgroundColor: primary }}>
        <div className="text-xs/relaxed opacity-80">{balanceLabel}</div>
        <div className="text-2xl font-bold tabular-nums">{scenario.balance} days</div>
        <div className="text-xs opacity-80">{scenario.person} · {scenario.location}</div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-600">{typeLabel}</label>
        <Select value={leaveType} onValueChange={setLeaveType}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LEAVE_TYPES.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-600">Number of days</label>
        <Input
          type="number"
          min={1}
          value={days}
          onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
          className="w-full"
        />
        <p className="text-[11px] text-slate-400">
          Try changing this above the {scenario.balance}-day balance to watch the check fire.
        </p>
      </div>

      {blocked && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 flex items-start gap-2">
          <XCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
          <div className="text-xs text-rose-700">
            <span className="font-semibold">Can't submit yet.</span> {days} days requested but only {scenario.balance} available.
            The employee sees this exact message — no silent failure.
          </div>
        </div>
      )}

      {submitted && !blocked && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
          <div className="text-xs text-emerald-700">
            <span className="font-semibold">Request sent.</span> It's on its way to {scenario.manager}. Track it under “My time off”.
          </div>
        </div>
      )}

      <Button
        onClick={onSubmit}
        className="w-full text-white"
        style={{ backgroundColor: primary }}
      >
        {submitLabel} {outcome === "block" ? <AlertTriangle className="w-4 h-4 ml-1.5" /> : <ArrowRight className="w-4 h-4 ml-1.5" />}
      </Button>
    </div>
  );
}

function ManagerView({
  scenario,
  leaveType,
  days,
  phase,
  onDecide,
}: {
  scenario: Scenario;
  leaveType: string;
  days: number;
  phase: string;
  onDecide: (approved: boolean) => void;
}) {
  if (phase === "idle") {
    return (
      <EmptyHint
        icon={UsersRound}
        title="Nothing waiting yet"
        body="Submit a request as the Employee first — it'll show up here for approval."
      />
    );
  }
  const decided = phase === "approved" || phase === "denied";
  return (
    <div className="space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Pending approval</div>
      <div className="rounded-lg border border-slate-200 p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#005151] text-white text-xs font-semibold flex items-center justify-center">
            {scenario.initials}
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-800">{scenario.person}</div>
            <div className="text-xs text-slate-500">{leaveType} · {days} day{days === 1 ? "" : "s"}</div>
          </div>
        </div>
        <div className="text-xs text-slate-500">
          Balance after this request: <span className="font-medium text-slate-700 tabular-nums">{scenario.balance - days} days</span>
        </div>
      </div>

      {decided ? (
        <div
          className={cn(
            "rounded-lg border px-3 py-2.5 flex items-center gap-2 text-xs font-medium",
            phase === "approved" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700"
          )}
        >
          {phase === "approved" ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
          You {phase === "approved" ? "approved" : "declined"} this request.
        </div>
      ) : (
        <div className="flex gap-2">
          <Button onClick={() => onDecide(true)} className="flex-1 bg-[#005151] hover:bg-[#003d3d] text-white">
            <CheckCircle2 className="w-4 h-4 mr-1.5" /> Approve
          </Button>
          <Button onClick={() => onDecide(false)} variant="outline" className="flex-1 border-rose-200 text-rose-600 hover:bg-rose-50">
            <XCircle className="w-4 h-4 mr-1.5" /> Decline
          </Button>
        </div>
      )}
    </div>
  );
}

function AdminView({
  scenario,
  phase,
  leaveType,
  days,
}: {
  scenario: Scenario;
  phase: string;
  leaveType: string;
  days: number;
}) {
  if (phase !== "approved") {
    return (
      <EmptyHint
        icon={Building2}
        title="Compliance view"
        body="Once a request is approved, it lands here for HR — view-only, with the full audit trail."
      />
    );
  }
  return (
    <div className="space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Company requests · view only</div>
      <div className="rounded-lg border border-slate-200 overflow-hidden">
        <div className="grid grid-cols-12 px-3 py-2 bg-slate-50 text-[11px] font-semibold text-slate-500">
          <span className="col-span-5">Employee</span>
          <span className="col-span-4">Type</span>
          <span className="col-span-3 text-right">Status</span>
        </div>
        <div className="grid grid-cols-12 px-3 py-2.5 text-sm items-center">
          <span className="col-span-5 text-slate-800 truncate">{scenario.person}</span>
          <span className="col-span-4 text-slate-600">{leaveType} · {days}d</span>
          <span className="col-span-3 text-right">
            <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">Approved</Badge>
          </span>
        </div>
      </div>
      <div className="rounded-lg border border-[#005151]/15 bg-[#005151]/[0.04] px-3 py-2.5 flex items-start gap-2">
        <ArrowRightLeft className="w-4 h-4 text-[#005151] mt-0.5 shrink-0" />
        <div className="text-xs text-slate-600">
          Written to <span className="font-medium text-slate-800">UKG Pro · Time-off requests</span> against {scenario.person}'s record.
          In test mode this is simulated and reversible.
        </div>
      </div>
    </div>
  );
}

function EmptyHint({ icon: Icon, title, body }: { icon: typeof User; title: string; body: string }) {
  return (
    <div className="text-center py-10 px-4">
      <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
        <Icon className="w-5 h-5 text-slate-400" />
      </div>
      <div className="text-sm font-semibold text-slate-700">{title}</div>
      <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">{body}</p>
    </div>
  );
}
