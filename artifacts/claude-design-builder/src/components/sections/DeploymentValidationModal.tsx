import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useNavigation } from "../NavigationContext";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  ChevronDown,
  AlertTriangle,
  RefreshCw,
  Copy,
  ShieldCheck,
  Database,
  Network,
  ScanLine,
  Rocket,
  FlaskConical,
  ClipboardList,
  ArrowRight,
  CircleDot,
} from "lucide-react";

type CheckStatus = "pending" | "running" | "passed" | "failed";
type Phase = "validating" | "deploying" | "ready";

type ConformanceCheck = {
  id: string;
  label: string;
  description: string;
  icon: typeof ShieldCheck;
  status: CheckStatus;
  duration?: string;
  error?: string;
};

const BASE_CHECKS: Omit<ConformanceCheck, "status" | "duration" | "error">[] = [
  {
    id: "registry",
    label: "Registry reference validation",
    description: "All asset registry references resolve to activated versions.",
    icon: Database,
  },
  {
    id: "guardrails",
    label: "Agent guardrail verification",
    description: "Agent guardrails are present and properly configured.",
    icon: ShieldCheck,
  },
  {
    id: "mcp",
    label: "MCP server connectivity check",
    description: "All referenced MCP servers are reachable from the sandbox.",
    icon: Network,
  },
  {
    id: "security",
    label: "Function security scan",
    description: "Function code passes static security scanning.",
    icon: ScanLine,
  },
];

const CHECK_DURATIONS: Record<string, string> = {
  registry: "0.8s",
  guardrails: "0.6s",
  mcp: "1.2s",
  security: "1.4s",
};

const PROGRESS_STEPS: { id: Phase; label: string; icon: typeof Rocket }[] = [
  { id: "validating", label: "Validating", icon: ShieldCheck },
  { id: "deploying", label: "Deploying to Sandbox", icon: Rocket },
  { id: "ready", label: "Ready for Testing", icon: FlaskConical },
];

const MCP_SERVERS = [
  {
    slug: "ukg-people-mcp",
    sandbox: "https://mcp.sandbox.ukg.io/ukg-people-mcp",
    production: "https://mcp.ukg.io/ukg-people-mcp",
  },
  {
    slug: "ukg-time-mcp",
    sandbox: "https://mcp.sandbox.ukg.io/ukg-time-mcp",
    production: "https://mcp.ukg.io/ukg-time-mcp",
  },
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function phaseIndex(phase: Phase) {
  return PROGRESS_STEPS.findIndex((s) => s.id === phase);
}

export function DeploymentValidationModal({
  open,
  onOpenChange,
  buildName,
  onDeployed,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  buildName: string | null;
  onDeployed?: () => void;
}) {
  const { toast } = useToast();
  const { setActiveSection } = useNavigation();
  const [phase, setPhase] = useState<Phase>("validating");
  const [checks, setChecks] = useState<ConformanceCheck[]>(
    BASE_CHECKS.map((c) => ({ ...c, status: "pending" }))
  );
  const [runKey, setRunKey] = useState(0);
  const deployedFired = useRef(false);

  const sandboxEndpoint = buildName
    ? `https://sandbox.ukg.io/es/${buildName}`
    : "https://sandbox.ukg.io/es/";

  useEffect(() => {
    if (open) setRunKey(0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    deployedFired.current = false;

    const run = async () => {
      setPhase("validating");
      setChecks(BASE_CHECKS.map((c) => ({ ...c, status: "pending" })));
      await sleep(300);

      for (let i = 0; i < BASE_CHECKS.length; i++) {
        if (cancelled) return;
        const check = BASE_CHECKS[i];
        setChecks((prev) =>
          prev.map((c, idx) => (idx === i ? { ...c, status: "running" } : c))
        );
        await sleep(650 + i * 180);
        if (cancelled) return;

        // The MCP connectivity check fails on the first attempt to demonstrate
        // the actionable error + re-run flow; it succeeds once re-run.
        const willFail = runKey === 0 && check.id === "mcp";
        if (willFail) {
          setChecks((prev) =>
            prev.map((c, idx) =>
              idx === i
                ? {
                    ...c,
                    status: "failed",
                    duration: CHECK_DURATIONS[c.id],
                    error:
                      "MCP server ukg-time-mcp is unreachable (ECONNREFUSED at mcp.sandbox.ukg.io). Verify the server is running and reachable from the sandbox, then re-run conformance.",
                  }
                : c
            )
          );
          return;
        }

        setChecks((prev) =>
          prev.map((c, idx) =>
            idx === i
              ? { ...c, status: "passed", duration: CHECK_DURATIONS[c.id] }
              : c
          )
        );
      }

      if (cancelled) return;
      setPhase("deploying");
      await sleep(1500);
      if (cancelled) return;
      setPhase("ready");
      if (!deployedFired.current) {
        deployedFired.current = true;
        onDeployed?.();
      }
    };

    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, runKey]);

  const allPassed = checks.every((c) => c.status === "passed");
  const anyFailed = checks.some((c) => c.status === "failed");

  const copy = (value: string, label: string) => {
    navigator.clipboard?.writeText(value);
    toast({ title: "Copied", description: `${label} copied to clipboard.` });
  };

  const goToTestCenter = () => {
    onOpenChange(false);
    setActiveSection("test-center");
  };

  const goToAuditTrail = () => {
    onOpenChange(false);
    setActiveSection("governance");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto p-0 gap-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-slate-100">
          <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Rocket className="w-5 h-5 text-emerald-600" />
            Validate &amp; Deploy to Sandbox
          </DialogTitle>
          <DialogDescription className="text-slate-500">
            {buildName ? (
              <>
                Conformance gate and sandbox deployment for{" "}
                <span className="font-mono text-slate-700">{buildName}</span>.
              </>
            ) : (
              "Conformance gate and sandbox deployment."
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-5 space-y-6">
          <ProgressIndicator phase={phase} />

          <ConformancePanel
            checks={checks}
            anyFailed={anyFailed}
            onRerun={() => setRunKey((k) => k + 1)}
          />

          {phase === "ready" && (
            <SandboxDetails
              endpoint={sandboxEndpoint}
              onCopy={copy}
            />
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3 rounded-b-lg">
          <button
            onClick={goToAuditTrail}
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700"
          >
            <ClipboardList className="w-4 h-4" />
            View deployment history
          </button>
          <Button
            onClick={goToTestCenter}
            disabled={phase !== "ready" || !allPassed}
            className="bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50"
          >
            <FlaskConical className="w-4 h-4 mr-2" />
            Go to Sandbox Test Center
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ProgressIndicator({ phase }: { phase: Phase }) {
  const current = phaseIndex(phase);
  return (
    <div className="flex items-center">
      {PROGRESS_STEPS.map((step, idx) => {
        const Icon = step.icon;
        const done = idx < current;
        const active = idx === current;
        return (
          <div key={step.id} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors",
                  done && "bg-emerald-600 border-emerald-600 text-white",
                  active && "bg-emerald-50 border-emerald-600 text-emerald-700",
                  !done && !active && "bg-white border-slate-200 text-slate-400"
                )}
              >
                {done ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : active ? (
                  <Icon className="w-5 h-5 animate-pulse" />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </div>
              <span
                className={cn(
                  "text-xs font-medium text-center whitespace-nowrap",
                  active ? "text-emerald-700" : done ? "text-slate-700" : "text-slate-400"
                )}
              >
                {step.label}
              </span>
            </div>
            {idx < PROGRESS_STEPS.length - 1 && (
              <div
                className={cn(
                  "h-0.5 flex-1 mx-2 mb-6 rounded-full transition-colors",
                  idx < current ? "bg-emerald-600" : "bg-slate-200"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function ConformancePanel({
  checks,
  anyFailed,
  onRerun,
}: {
  checks: ConformanceCheck[];
  anyFailed: boolean;
  onRerun: () => void;
}) {
  const passedCount = checks.filter((c) => c.status === "passed").length;
  return (
    <section className="bg-white border border-slate-200 rounded-lg shadow-sm">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Conformance Gate</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {passedCount} of {checks.length} checks passed
          </p>
        </div>
        {anyFailed && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRerun}
            className="border-slate-200 text-slate-700"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            Re-run Conformance
          </Button>
        )}
      </div>
      <div className="divide-y divide-slate-100">
        {checks.map((check) => (
          <CheckRow key={check.id} check={check} />
        ))}
      </div>
    </section>
  );
}

function CheckRow({ check }: { check: ConformanceCheck }) {
  const Icon = check.icon;
  return (
    <div className="px-4 py-3">
      <div className="flex items-center gap-3">
        <StatusIcon status={check.status} fallback={Icon} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-900">{check.label}</span>
            {check.status === "passed" && check.duration && (
              <span className="text-xs text-slate-400">{check.duration}</span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{check.description}</p>
        </div>
        <StatusBadge status={check.status} />
      </div>
      {check.status === "failed" && check.error && (
        <Collapsible className="ml-8 mt-2">
          <CollapsibleTrigger className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700">
            <ChevronDown className="w-3.5 h-3.5" />
            Show error
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="mt-2 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{check.error}</span>
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}

function StatusIcon({
  status,
  fallback: Fallback,
}: {
  status: CheckStatus;
  fallback: typeof ShieldCheck;
}) {
  const base = "w-8 h-8 rounded-md flex items-center justify-center shrink-0";
  if (status === "passed")
    return (
      <div className={cn(base, "bg-emerald-50")}>
        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
      </div>
    );
  if (status === "failed")
    return (
      <div className={cn(base, "bg-red-50")}>
        <XCircle className="w-4 h-4 text-red-600" />
      </div>
    );
  if (status === "running")
    return (
      <div className={cn(base, "bg-emerald-50")}>
        <Loader2 className="w-4 h-4 text-emerald-600 animate-spin" />
      </div>
    );
  return (
    <div className={cn(base, "bg-slate-100")}>
      <Fallback className="w-4 h-4 text-slate-400" />
    </div>
  );
}

function StatusBadge({ status }: { status: CheckStatus }) {
  if (status === "passed")
    return (
      <Badge
        variant="outline"
        className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] uppercase tracking-wide shadow-none shrink-0"
      >
        Passed
      </Badge>
    );
  if (status === "failed")
    return (
      <Badge
        variant="outline"
        className="bg-red-50 text-red-700 border-red-200 text-[10px] uppercase tracking-wide shadow-none shrink-0"
      >
        Failed
      </Badge>
    );
  if (status === "running")
    return (
      <Badge
        variant="outline"
        className="bg-slate-50 text-slate-600 border-slate-200 text-[10px] uppercase tracking-wide shadow-none shrink-0"
      >
        Running
      </Badge>
    );
  return (
    <Badge
      variant="outline"
      className="bg-slate-50 text-slate-400 border-slate-200 text-[10px] uppercase tracking-wide shadow-none shrink-0"
    >
      Pending
    </Badge>
  );
}

function SandboxDetails({
  endpoint,
  onCopy,
}: {
  endpoint: string;
  onCopy: (value: string, label: string) => void;
}) {
  return (
    <section className="bg-white border border-emerald-200 rounded-lg shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-emerald-100 bg-emerald-50 flex items-center gap-2">
        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
        <h3 className="text-sm font-semibold text-emerald-800">
          Sandbox Environment Details
        </h3>
      </div>
      <div className="p-4 space-y-4">
        <ValueRow
          label="Sandbox endpoint"
          value={endpoint}
          onCopy={onCopy}
        />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
            Resolved MCP servers
          </p>
          <div className="space-y-3">
            {MCP_SERVERS.map((server) => (
              <div
                key={server.slug}
                className="rounded-md border border-slate-200 p-3 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <Network className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-sm font-medium text-slate-800 font-mono">
                    {server.slug}
                  </span>
                </div>
                <ValueRow
                  label="Sandbox"
                  value={server.sandbox}
                  onCopy={onCopy}
                  badge="active"
                />
                <ValueRow
                  label="Production"
                  value={server.production}
                  onCopy={onCopy}
                  muted
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ValueRow({
  label,
  value,
  onCopy,
  badge,
  muted,
}: {
  label: string;
  value: string;
  onCopy: (value: string, label: string) => void;
  badge?: string;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-20 shrink-0 flex items-center gap-1.5">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        {badge && (
          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600">
            <CircleDot className="w-2.5 h-2.5" />
            {badge}
          </span>
        )}
      </div>
      <code
        className={cn(
          "flex-1 min-w-0 truncate text-xs font-mono rounded bg-slate-50 border border-slate-200 px-2 py-1.5",
          muted ? "text-slate-400" : "text-slate-700"
        )}
      >
        {value}
      </code>
      <button
        onClick={() => onCopy(value, label)}
        className="p-1.5 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600 shrink-0"
        aria-label={`Copy ${label}`}
      >
        <Copy className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
