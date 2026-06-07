import { useState } from "react";
import { useBuilder, PageDeployment } from "../BuilderContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Puzzle, Table2, Files, RefreshCw, Plus, ChevronDown, CheckCircle2, XCircle, Rocket } from "lucide-react";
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
    description: "Build page bundles generated from the page builder, then deploy to sandbox.",
  },
};

function toBuildRecord(p: PageDeployment): BuildRecord {
  return {
    id: p.id,
    name: p.name,
    status: p.status === "Succeeded" ? "Succeeded" : "Failed",
    timestamp: p.timestamp,
    bundle: p.bundle,
    deployed: p.deployed,
  };
}

export function BuildDeployScreen() {
  const { pageDeployments } = useBuilder();
  const [recordType, setRecordType] = useState<RecordType>("pages");
  const [validating, setValidating] = useState<BuildRecord | null>(null);
  const [extraDeployed, setExtraDeployed] = useState<Set<string>>(new Set());

  const rawRecords: BuildRecord[] =
    recordType === "extensions"
      ? EXTENSION_BUILDS
      : recordType === "extension-tables"
      ? EXTENSION_TABLE_BUILDS
      : pageDeployments.map(toBuildRecord);

  const records: BuildRecord[] = rawRecords.map((r) =>
    extraDeployed.has(r.id) ? { ...r, deployed: true } : r
  );

  const meta = SECTION_META[recordType];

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
                  active ? "bg-emerald-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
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
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
            <Plus className="w-4 h-4 mr-2" /> New Build
          </Button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
        <div className="px-5 py-3 border-b border-slate-100">
          <h4 className="text-base font-semibold text-slate-900">Build History</h4>
        </div>
        {records.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-slate-400">
            No builds yet. Add a page from the builder to create your first build.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {records.map((record) => (
              <BuildRow
                key={record.id}
                record={record}
                onValidateDeploy={() => setValidating(record)}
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
          if (validating) {
            setExtraDeployed((prev) => new Set(prev).add(validating.id));
          }
        }}
      />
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
            className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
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
