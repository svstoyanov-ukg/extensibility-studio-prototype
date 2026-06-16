import { useState } from "react";
import { useBuilder, PageDeployment, PIPELINE_STEPS, pipelineProgress } from "../BuilderContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Puzzle,
  Table2,
  Files,
  RefreshCw,
  Plus,
  ChevronDown,
  CheckCircle2,
  XCircle,
  Rocket,
  Cloud,
  GitBranch,
  Github,
  ExternalLink,
} from "lucide-react";
import { DeploymentValidationModal } from "./DeploymentValidationModal";

type RecordType = "extensions" | "extension-tables" | "pages";

type BuildRecord = {
  id: string;
  name: string;
  status: "Succeeded" | "Failed";
  timestamp: string;
  bundle: string;
  deployed: boolean;
};

const EXTENSION_BUILDS: BuildRecord[] = [
  {
    id: "ext-global-pto-v1",
    name: "ext-global-pto-v1",
    status: "Succeeded",
    timestamp: "Jun 06, 10:02 AM",
    bundle: "us-docker.pkg.dev/ukg-eng/strat/es-bundles/ext-global-pto-v1:9af2c10-7b41-4e2a-9c33-1de9f0a4b218",
    deployed: true,
  },
  {
    id: "ext-meal-break-v2",
    name: "ext-meal-break-compliance-v2",
    status: "Succeeded",
    timestamp: "Jun 04, 03:21 PM",
    bundle: "us-docker.pkg.dev/ukg-eng/strat/es-bundles/ext-meal-break-compliance-v2:1cd7e93-44ab-4901-8f02-aa12bc77de01",
    deployed: false,
  },
];

const EXTENSION_TABLE_BUILDS: BuildRecord[] = [
  {
    id: "ext-annual-salary-v3",
    name: "ext-annual-salary-v3",
    status: "Succeeded",
    timestamp: "May 29, 04:14 AM",
    bundle: "us-docker.pkg.dev/ukg-eng/strat/es-research/ddl-bundles/ext-annual-salary-v3:68154692-70ec-4476-81af-c67c63e9da82",
    deployed: true,
  },
  {
    id: "ext-annual-salary-v2",
    name: "ext-annual-salary-v2",
    status: "Failed",
    timestamp: "May 29, 03:53 AM",
    bundle: "/ddl-bundles/ext-annual-salary-v2:2ac9fbe5-4b7a-4d87-ad21-d6772ae39fca",
    deployed: false,
  },
  {
    id: "ext-annual-salary",
    name: "ext-annual-salary",
    status: "Failed",
    timestamp: "May 29, 03:43 AM",
    bundle: "ext_annual_salary @V1",
    deployed: false,
  },
];

const RECORD_TABS: { id: RecordType; label: string; icon: typeof Puzzle }[] = [
  { id: "extensions", label: "Extensions", icon: Puzzle },
  { id: "extension-tables", label: "Extension Tables", icon: Table2 },
  { id: "pages", label: "Pages", icon: Files },
];

const SECTION_META: Record<RecordType, { title: string; description: string }> = {
  extensions: {
    title: "Extension Builds",
    description: "Build extension bundles from activated versions, then deploy to sandbox.",
  },
  "extension-tables": {
    title: "Extension Table Builds",
    description: "Build Flyway images from activated table versions, then deploy to sandbox.",
  },
  pages: {
    title: "Page Builds",
    description: "Build page bundles from the page builder, then move them through the deployment pipeline.",
  },
};

type ValidationTarget = { id: string; name: string; isPage: boolean };

export function BuildDeployScreen() {
  const { pageDeployments, markSandboxDeployed } = useBuilder();
  const [recordType, setRecordType] = useState<RecordType>("pages");
  const [validating, setValidating] = useState<ValidationTarget | null>(null);
  const [extraDeployed, setExtraDeployed] = useState<Set<string>>(new Set());

  const meta = SECTION_META[recordType];

  const staticRecords: BuildRecord[] = (
    recordType === "extensions" ? EXTENSION_BUILDS : EXTENSION_TABLE_BUILDS
  ).map((r) => (extraDeployed.has(r.id) ? { ...r, deployed: true } : r));

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Build &amp; Deploy</h2>
          <p className="text-slate-500 mt-1">Build and deploy extensions, extension tables, and pages to sandbox.</p>
        </div>
        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
          {RECORD_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = recordType === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setRecordType(tab.id)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                  active ? "bg-primary text-primary-foreground shadow-sm" : "text-slate-600 hover:bg-slate-100"
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{meta.title}</h3>
          <p className="text-sm text-slate-500 mt-0.5">{meta.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Refresh builds">
            <RefreshCw className="w-4 h-4" />
          </button>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus className="w-4 h-4 mr-2" /> New Build
          </Button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
        <div className="px-5 py-3 border-b border-slate-100">
          <h4 className="text-base font-semibold text-slate-900">Build History</h4>
        </div>
        {recordType === "pages" ? (
          pageDeployments.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="divide-y divide-slate-100">
              {pageDeployments.map((page) => (
                <PageBuildRow
                  key={page.id}
                  page={page}
                  onValidateDeploy={() => setValidating({ id: page.id, name: page.name, isPage: true })}
                />
              ))}
            </div>
          )
        ) : staticRecords.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="divide-y divide-slate-100">
            {staticRecords.map((record) => (
              <BuildRow
                key={record.id}
                record={record}
                onValidateDeploy={() => setValidating({ id: record.id, name: record.name, isPage: false })}
              />
            ))}
          </div>
        )}
      </div>

      <DeploymentValidationModal
        open={validating !== null}
        onOpenChange={(o) => {
          if (!o) setValidating(null);
        }}
        buildName={validating?.name ?? null}
        onDeployed={() => {
          if (!validating) return;
          if (validating.isPage) markSandboxDeployed(validating.id);
          else setExtraDeployed((prev) => new Set(prev).add(validating.id));
        }}
      />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="px-5 py-12 text-center text-sm text-slate-400">
      No builds yet. Add a page from the builder to create your first build.
    </div>
  );
}

function PipelineTracker({ flags }: { flags: boolean[] }) {
  const currentIndex = flags.findIndex((f) => !f);
  return (
    <div className="mt-3 ml-11 flex items-center">
      {PIPELINE_STEPS.map((step, idx) => {
        const done = flags[idx];
        const active = idx === currentIndex;
        return (
          <div key={step.id} className="flex items-center">
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "w-4 h-4 rounded-full flex items-center justify-center border text-[9px]",
                  done && "bg-primary border-primary text-primary-foreground",
                  active && "bg-accent border-primary text-primary",
                  !done && !active && "bg-white border-slate-200 text-slate-300"
                )}
              >
                {done ? <CheckCircle2 className="w-3 h-3" /> : idx + 1}
              </span>
              <span
                className={cn(
                  "text-[11px] whitespace-nowrap",
                  done ? "text-slate-600" : active ? "text-primary font-medium" : "text-slate-400"
                )}
              >
                {step.label}
              </span>
            </div>
            {idx < PIPELINE_STEPS.length - 1 && (
              <div className={cn("w-6 h-px mx-2", flags[idx] ? "bg-emerald-400" : "bg-slate-200")} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function PageBuildRow({
  page,
  onValidateDeploy,
}: {
  page: PageDeployment;
  onValidateDeploy: () => void;
}) {
  const progress = pipelineProgress(page);
  return (
    <div className="px-5 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm text-slate-900">{page.name}</span>
              <Badge
                variant="outline"
                className="text-[10px] uppercase tracking-wide shadow-none bg-emerald-50 text-emerald-700 border-emerald-200"
              >
                Build {page.status}
              </Badge>
              <span className="text-xs text-slate-400">{page.timestamp}</span>
            </div>
            <div className="text-xs text-slate-500 font-mono mt-1 break-all">{page.bundle}</div>
            <div className="flex items-center gap-x-3 gap-y-1.5 flex-wrap mt-2 text-xs">
              <span className="text-slate-500">
                Version <span className="font-mono text-slate-700">{page.version}</span>
              </span>
              <a
                href={`https://github.com/${page.repo}/tree/${page.commit}`}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-1.5 rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800 shadow-sm transition-colors hover:bg-emerald-100 hover:border-emerald-400"
              >
                <Github className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono">{page.repo}</span>
                <span className="inline-flex items-center gap-0.5 rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] text-emerald-700 group-hover:bg-emerald-200">
                  <GitBranch className="w-3 h-3" />
                  {page.branch}
                </span>
                <span className="font-mono text-[10px] text-emerald-600">#{page.commit}</span>
                <ExternalLink className="w-3 h-3 shrink-0 opacity-70" />
              </a>
            </div>
            <button className="mt-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700">
              <ChevronDown className="w-3.5 h-3.5" /> Show log
            </button>
          </div>
        </div>
        <div className="shrink-0">
          {progress.fullyDeployed ? (
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 shadow-none">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Deployed
            </Badge>
          ) : page.sandboxDeployed ? (
            <Badge variant="outline" className="bg-sky-50 text-sky-700 border-sky-200 shadow-none">
              <Cloud className="w-3.5 h-3.5 mr-1" /> In Sandbox
            </Badge>
          ) : (
            <Button
              size="sm"
              onClick={onValidateDeploy}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Rocket className="w-3.5 h-3.5 mr-1.5" /> Validate &amp; Deploy
            </Button>
          )}
        </div>
      </div>

      <PipelineTracker flags={progress.flags} />

      {!progress.fullyDeployed && (
        <p className="mt-2 ml-11 text-[11px] text-slate-400">
          {progress.done} of {progress.total} stages complete · Next:{" "}
          <span className="text-slate-600 font-medium">{progress.currentLabel}</span>
        </p>
      )}
    </div>
  );
}

function BuildRow({
  record,
  onValidateDeploy,
}: {
  record: BuildRecord;
  onValidateDeploy: () => void;
}) {
  const succeeded = record.status === "Succeeded";
  return (
    <div className="px-5 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-8 h-8 rounded-md bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
            {succeeded ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            ) : (
              <XCircle className="w-4 h-4 text-red-500" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm text-slate-900">{record.name}</span>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] uppercase tracking-wide shadow-none",
                  succeeded
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-red-50 text-red-700 border-red-200"
                )}
              >
                {record.status}
              </Badge>
              <span className="text-xs text-slate-400">{record.timestamp}</span>
            </div>
            <div className="text-xs text-slate-500 font-mono mt-1 break-all">{record.bundle}</div>
            <button className="mt-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700">
              <ChevronDown className="w-3.5 h-3.5" /> Show log
            </button>
          </div>
        </div>
        {record.deployed ? (
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 shrink-0 shadow-none">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Deployed
          </Badge>
        ) : succeeded ? (
          <Button
            size="sm"
            onClick={onValidateDeploy}
            className="bg-primary hover:bg-primary/90 text-primary-foreground shrink-0"
          >
            <Rocket className="w-3.5 h-3.5 mr-1.5" /> Validate &amp; Deploy
          </Button>
        ) : null}
      </div>
      {succeeded && record.deployed && (
        <div className="mt-3 ml-11 flex items-center gap-3 text-xs text-slate-500">
          <span className="font-medium text-slate-600">Deploy</span>
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] uppercase tracking-wide shadow-none">
            Succeeded
          </Badge>
          <button className="inline-flex items-center gap-1 hover:text-slate-700">
            <ChevronDown className="w-3.5 h-3.5" /> Show log
          </button>
        </div>
      )}
    </div>
  );
}
