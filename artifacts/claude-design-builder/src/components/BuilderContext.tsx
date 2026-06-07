import { createContext, useContext, useState, ReactNode } from "react";
import { MOCK_DATA } from "@/data/mockData";

export type BuilderState = {
  currentStage: number;
  setCurrentStage: (stage: number) => void;
  
  // Stage 2
  prompt: string;
  setPrompt: (p: string) => void;
  
  // Stage 3
  generateChecklist: Record<string, boolean>;
  setGenerateChecklist: (c: Record<string, boolean> | ((prev: Record<string, boolean>) => Record<string, boolean>)) => void;

  // Stage 5
  colors: { primary: string; success: string; warning: string; error: string };
  setColors: (c: any) => void;
  labels: { ptoBalance: string; ptoType: string; submitButton: string };
  setLabels: (l: any) => void;
  spacing: string;
  setSpacing: (s: string) => void;

  reset: () => void;
};

const BuilderContext = createContext<BuilderState | null>(null);

export function BuilderProvider({ children }: { children: ReactNode }) {
  const [currentStage, setCurrentStage] = useState(1);
  const [prompt, setPrompt] = useState(MOCK_DATA.stage2.prompt);
  const [generateChecklist, setGenerateChecklist] = useState<Record<string, boolean>>({});
  
  const [colors, setColors] = useState(MOCK_DATA.stage5.defaultColors);
  const [labels, setLabels] = useState(MOCK_DATA.stage5.defaultLabels);
  const [spacing, setSpacing] = useState(MOCK_DATA.stage5.defaultSpacing);

  const reset = () => {
    setCurrentStage(1);
    setPrompt(MOCK_DATA.stage2.prompt);
    setGenerateChecklist({});
    setColors(MOCK_DATA.stage5.defaultColors);
    setLabels(MOCK_DATA.stage5.defaultLabels);
    setSpacing(MOCK_DATA.stage5.defaultSpacing);
  };

  return (
    <BuilderContext.Provider
      value={{
        currentStage,
        setCurrentStage,
        prompt,
        setPrompt,
        generateChecklist,
        setGenerateChecklist,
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
