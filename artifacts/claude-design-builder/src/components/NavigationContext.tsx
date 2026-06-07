import { createContext, useContext, useState, ReactNode } from "react";

export type SectionId =
  | "home"
  | "extensions"
  | "asset-registry"
  | "pages"
  | "rule-manager"
  | "ai-agents"
  | "functions"
  | "extension-tables"
  | "pipelines"
  | "custom-views"
  | "unified-data-context"
  | "executions"
  | "build-deploy"
  | "test-center"
  | "governance"
  | "submit-for-review"
  | "notifications"
  | "analytics"
  | "marketplace"
  | "settings";

type NavigationState = {
  activeSection: SectionId;
  setActiveSection: (section: SectionId) => void;
};

const NavigationContext = createContext<NavigationState | null>(null);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [activeSection, setActiveSection] = useState<SectionId>("asset-registry");

  return (
    <NavigationContext.Provider value={{ activeSection, setActiveSection }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const ctx = useContext(NavigationContext);
  if (!ctx) throw new Error("useNavigation must be used within NavigationProvider");
  return ctx;
}
