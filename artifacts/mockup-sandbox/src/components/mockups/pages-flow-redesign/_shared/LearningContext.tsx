import { createContext, useContext, useState, ReactNode } from "react";

// Tracks the first-run onboarding and the glossary so the Header (and any
// "what's this?" tooltip) can open them from anywhere.
type LearningState = {
  // First-run onboarding
  onboardingOpen: boolean;
  openOnboarding: () => void;
  closeOnboarding: () => void;

  // Glossary lookup. termId optionally deep-links to a specific entry.
  glossaryOpen: boolean;
  glossaryTermId: string | null;
  openGlossary: (termId?: string) => void;
  closeGlossary: () => void;
};

const LearningContext = createContext<LearningState | null>(null);

export function LearningProvider({
  children,
  startWithOnboarding = true,
}: {
  children: ReactNode;
  startWithOnboarding?: boolean;
}) {
  const [onboardingOpen, setOnboardingOpen] = useState(startWithOnboarding);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [glossaryTermId, setGlossaryTermId] = useState<string | null>(null);

  const openGlossary = (termId?: string) => {
    setGlossaryTermId(termId ?? null);
    setGlossaryOpen(true);
  };

  return (
    <LearningContext.Provider
      value={{
        onboardingOpen,
        openOnboarding: () => setOnboardingOpen(true),
        closeOnboarding: () => setOnboardingOpen(false),
        glossaryOpen,
        glossaryTermId,
        openGlossary,
        closeGlossary: () => setGlossaryOpen(false),
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error("useLearning must be used within LearningProvider");
  return ctx;
}
