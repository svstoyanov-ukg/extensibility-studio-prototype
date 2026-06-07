import { createContext, useContext, useState, ReactNode } from "react";
import { MOCK_DATA, REGISTRY_ASSETS, RegistryAsset } from "@/data/mockData";

export type PageDeployment = {
  id: string;
  name: string;
  version: string;
  bundle: string;
  status: "Succeeded";
  timestamp: string;
  deployed: boolean;
};

export type BuilderState = {
  builderOpen: boolean;
  openBuilder: () => void;
  closeBuilder: () => void;

  currentStage: number;
  setCurrentStage: (stage: number) => void;

  // Deployment pipeline (Pages record type)
  pageDeployments: PageDeployment[];
  addPageDeployment: (name: string) => void;

  // Step 1 - Registry
  selectedAssetIds: string[];
  toggleAsset: (id: string) => void;
  clearSelectedAssets: () => void;
  selectedAssets: RegistryAsset[];

  // Step 2 - Prompt
  prompt: string;
  setPrompt: (p: string) => void;

  // Step 3 - Refine
  colors: { primary: string; success: string; warning: string; error: string };
  setColors: (c: any) => void;
  labels: { ptoBalance: string; ptoType: string; submitButton: string };
  setLabels: (l: any) => void;
  spacing: string;
  setSpacing: (s: string) => void;

  reset: () => void;
};

const BuilderContext = createContext<BuilderState | null>(null);

const DEFAULT_SELECTED_ASSET_IDS = [
  "pto-request",
  "pto-balance",
  "validate-pto-request",
  "get-allowed-pto-types",
  "people-persons-api",
  "timekeeping-api",
  "pto-approval-process",
  "pto-notify-manager",
];

const SEED_PAGE_DEPLOYMENTS: PageDeployment[] = [
  {
    id: "pg-pto-request-v2",
    name: "pto-request-form-v2",
    version: "26.06.05.02",
    bundle: "us-docker.pkg.dev/ukg-eng/strat/es-pages/pto-request-form-v2:6a1f8e2-3bd9-4a02-91ce-22fb19ab77c1",
    status: "Succeeded",
    timestamp: "Jun 06, 09:41 AM",
    deployed: true,
  },
  {
    id: "pg-approvals-v1",
    name: "manager-approvals-v1",
    version: "26.06.04.01",
    bundle: "us-docker.pkg.dev/ukg-eng/strat/es-pages/manager-approvals-v1:c0d4a7b-1ee2-4f55-8a90-7d31cc02ab55",
    status: "Succeeded",
    timestamp: "Jun 05, 02:18 PM",
    deployed: true,
  },
];

export function BuilderProvider({ children }: { children: ReactNode }) {
  const [builderOpen, setBuilderOpen] = useState(false);
  const [currentStage, setCurrentStage] = useState(1);
  const [pageDeployments, setPageDeployments] = useState<PageDeployment[]>(SEED_PAGE_DEPLOYMENTS);
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>(DEFAULT_SELECTED_ASSET_IDS);
  const [prompt, setPrompt] = useState(MOCK_DATA.prompt);

  const [colors, setColors] = useState(MOCK_DATA.refine.defaultColors);
  const [labels, setLabels] = useState(MOCK_DATA.refine.defaultLabels);
  const [spacing, setSpacing] = useState(MOCK_DATA.refine.defaultSpacing);

  const toggleAsset = (id: string) => {
    setSelectedAssetIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const clearSelectedAssets = () => setSelectedAssetIds([]);

  const selectedAssets = REGISTRY_ASSETS.filter((a) => selectedAssetIds.includes(a.id));

  const reset = () => {
    setCurrentStage(1);
    setSelectedAssetIds(DEFAULT_SELECTED_ASSET_IDS);
    setPrompt(MOCK_DATA.prompt);
    setColors(MOCK_DATA.refine.defaultColors);
    setLabels(MOCK_DATA.refine.defaultLabels);
    setSpacing(MOCK_DATA.refine.defaultSpacing);
  };

  const openBuilder = () => {
    reset();
    setBuilderOpen(true);
  };

  const closeBuilder = () => setBuilderOpen(false);

  const addPageDeployment = (name: string) => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "page";
    const version = MOCK_DATA.test.testingResults.deploymentVersion;
    const now = new Date();
    const timestamp = now.toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    const hash = Math.random().toString(16).slice(2, 9);
    const record: PageDeployment = {
      id: `pg-${slug}-${hash}`,
      name: `${slug}-v1`,
      version,
      bundle: `us-docker.pkg.dev/ukg-eng/strat/es-pages/${slug}-v1:${hash}-auto-generated-from-builder`,
      status: "Succeeded",
      timestamp,
      deployed: true,
    };
    setPageDeployments((prev) => [record, ...prev]);
  };

  return (
    <BuilderContext.Provider
      value={{
        builderOpen,
        openBuilder,
        closeBuilder,
        currentStage,
        setCurrentStage,
        pageDeployments,
        addPageDeployment,
        selectedAssetIds,
        toggleAsset,
        clearSelectedAssets,
        selectedAssets,
        prompt,
        setPrompt,
        colors,
        setColors,
        labels,
        setLabels,
        spacing,
        setSpacing,
        reset,
      }}
    >
      {children}
    </BuilderContext.Provider>
  );
}

export function useBuilder() {
  const ctx = useContext(BuilderContext);
  if (!ctx) throw new Error("useBuilder must be used within BuilderProvider");
  return ctx;
}
