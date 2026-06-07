import { createContext, useContext, useState, ReactNode } from "react";
import { MOCK_DATA, REGISTRY_ASSETS, RegistryAsset } from "@/data/mockData";

export type BuilderState = {
  builderOpen: boolean;
  openBuilder: () => void;
  closeBuilder: () => void;

  currentStage: number;
  setCurrentStage: (stage: number) => void;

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

export function BuilderProvider({ children }: { children: ReactNode }) {
  const [builderOpen, setBuilderOpen] = useState(false);
  const [currentStage, setCurrentStage] = useState(1);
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

  return (
    <BuilderContext.Provider
      value={{
        builderOpen,
        openBuilder,
        closeBuilder,
        currentStage,
        setCurrentStage,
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
