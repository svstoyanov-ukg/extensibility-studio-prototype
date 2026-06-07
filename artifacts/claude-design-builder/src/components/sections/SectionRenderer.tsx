import { useNavigation, SectionId } from "../NavigationContext";
import { PagesScreen } from "./PagesScreen";
import { RuleManagerScreen } from "./RuleManagerScreen";
import { BuildDeployScreen } from "./BuildDeployScreen";
import { TestCenterScreen } from "./TestCenterScreen";
import { GovernanceScreen } from "./GovernanceScreen";
import { SubmitForReviewScreen } from "./SubmitForReviewScreen";
import { NotificationsScreen } from "./NotificationsScreen";
import { PlaceholderScreen } from "./PlaceholderScreen";
import {
  LayoutGrid,
  Puzzle,
  Bot,
  FunctionSquare,
  Table2,
  GitBranch,
  LayoutPanelTop,
  Network,
  PlayCircle,
  BarChart3,
  Store,
  Settings,
} from "lucide-react";

const PLACEHOLDERS: Record<
  Exclude<
    SectionId,
    | "asset-registry"
    | "pages"
    | "rule-manager"
    | "build-deploy"
    | "test-center"
    | "governance"
    | "submit-for-review"
    | "notifications"
  >,
  { title: string; description: string; icon: typeof LayoutGrid }
> = {
  home: { title: "Home", description: "Your Extensibility Studio overview and recent activity.", icon: LayoutGrid },
  extensions: { title: "Extensions", description: "Manage and version the extensions you build on the platform.", icon: Puzzle },
  "ai-agents": { title: "AI Agents", description: "Design autonomous agents that act across your data and workflows.", icon: Bot },
  functions: { title: "Functions", description: "Author serverless functions (FaaS) that power your extensions.", icon: FunctionSquare },
  "extension-tables": { title: "Extension Tables", description: "Define custom tables that extend the core data model.", icon: Table2 },
  pipelines: { title: "Pipelines", description: "Move and transform data between systems on a schedule.", icon: GitBranch },
  "custom-views": { title: "Custom Views", description: "Compose tailored views over your unified data context.", icon: LayoutPanelTop },
  "unified-data-context": { title: "Unified Data Context", description: "Explore the connected graph of people, time, and pay data.", icon: Network },
  executions: { title: "Executions", description: "Monitor live and historical runs of workflows and functions.", icon: PlayCircle },
  analytics: { title: "Analytics", description: "Measure adoption and performance across your extensions.", icon: BarChart3 },
  marketplace: { title: "Marketplace", description: "Discover and install pre-built extensions and assets.", icon: Store },
  settings: { title: "Settings", description: "Manage workspace preferences, members, and access.", icon: Settings },
};

export function SectionRenderer() {
  const { activeSection } = useNavigation();

  if (activeSection === "pages") return <PagesScreen />;
  if (activeSection === "rule-manager") return <RuleManagerScreen />;
  if (activeSection === "build-deploy") return <BuildDeployScreen />;
  if (activeSection === "test-center") return <TestCenterScreen />;
  if (activeSection === "governance") return <GovernanceScreen />;
  if (activeSection === "submit-for-review") return <SubmitForReviewScreen />;
  if (activeSection === "notifications") return <NotificationsScreen />;

  const meta = PLACEHOLDERS[activeSection as keyof typeof PLACEHOLDERS];
  return <PlaceholderScreen title={meta.title} description={meta.description} icon={meta.icon} />;
}
