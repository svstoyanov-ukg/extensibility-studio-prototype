import { useState } from "react";
import { cn } from "@/lib/utils";
import { useNavigation, SectionId } from "./NavigationContext";
import {
  LayoutGrid,
  Puzzle,
  Database,
  Files,
  Scale,
  Bot,
  FunctionSquare,
  Server,
  Table2,
  GitBranch,
  LayoutPanelTop,
  Network,
  PlayCircle,
  Rocket,
  Bell,
  BarChart3,
  Store,
  Settings,
  ChevronDown,
  ChevronUp,
  Boxes,
  FlaskConical,
  ShieldCheck,
  Send,
  Pin,
} from "lucide-react";

type IconType = typeof LayoutGrid;

export function Sidebar() {
  const { activeSection, setActiveSection } = useNavigation();
  const [dataServicesOpen, setDataServicesOpen] = useState(false);
  const [deploymentOpen, setDeploymentOpen] = useState(false);

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col bg-white border-r border-slate-200 h-screen sticky top-0">
      {/* Brand header */}
      <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-700 px-5 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-extrabold tracking-tight text-lime-300 leading-none">UKG</span>
          <span className="h-7 w-px bg-white/30" />
          <span className="text-sm font-semibold text-white leading-tight">
            Extensibility
            <br />
            Studio
          </span>
        </div>
        <button className="text-white/60 hover:text-white transition-colors" aria-label="Pin sidebar">
          <Pin className="w-4 h-4" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <NavRow icon={LayoutGrid} label="Home" section="home" active={activeSection === "home"} onSelect={setActiveSection} />
        </div>

        <Section label="Build">
          <NavRow icon={Puzzle} label="Extensions" section="extensions" active={activeSection === "extensions"} onSelect={setActiveSection} />
          <NavRow icon={Database} label="Asset Registry" section="asset-registry" active={activeSection === "asset-registry"} onSelect={setActiveSection} />
          <NavRow icon={Files} label="Pages" section="pages" active={activeSection === "pages"} onSelect={setActiveSection} />
          <NavRow icon={Scale} label="Rule Manager" section="rule-manager" active={activeSection === "rule-manager"} onSelect={setActiveSection} />
          <NavRow icon={Bot} label="AI Agents" section="ai-agents" active={activeSection === "ai-agents"} onSelect={setActiveSection} />
          <NavRow icon={FunctionSquare} label="Functions" section="functions" active={activeSection === "functions"} onSelect={setActiveSection} />
          <ExpandableRow
            icon={Server}
            label="Data Services"
            open={dataServicesOpen}
            onToggle={() => setDataServicesOpen((v) => !v)}
          >
            <SubRow num={1} icon={Table2} label="Extension Tables" section="extension-tables" active={activeSection === "extension-tables"} onSelect={setActiveSection} />
            <SubRow num={2} icon={GitBranch} label="Pipelines" section="pipelines" active={activeSection === "pipelines"} onSelect={setActiveSection} />
            <SubRow num={3} icon={LayoutPanelTop} label="Custom Views" section="custom-views" active={activeSection === "custom-views"} onSelect={setActiveSection} />
            <SubRow num={4} icon={Network} label="Unified Data Context" section="unified-data-context" active={activeSection === "unified-data-context"} onSelect={setActiveSection} />
          </ExpandableRow>
        </Section>

        <Section label="Operate">
          <NavRow icon={PlayCircle} label="Executions" section="executions" active={activeSection === "executions"} onSelect={setActiveSection} />
          <ExpandableRow
            icon={Rocket}
            label="Deployment"
            open={deploymentOpen}
            onToggle={() => setDeploymentOpen((v) => !v)}
          >
            <SubRow num={1} icon={Boxes} label="Build & Deploy" section="build-deploy" active={activeSection === "build-deploy"} onSelect={setActiveSection} />
            <SubRow num={2} icon={FlaskConical} label="Test Center" section="test-center" active={activeSection === "test-center"} onSelect={setActiveSection} />
            <SubRow num={3} icon={ShieldCheck} label="Governance" section="governance" active={activeSection === "governance"} onSelect={setActiveSection} />
            <SubRow num={4} icon={Send} label="Submit for Review" section="submit-for-review" active={activeSection === "submit-for-review"} onSelect={setActiveSection} />
          </ExpandableRow>
          <NavRow icon={Bell} label="Notifications" section="notifications" active={activeSection === "notifications"} onSelect={setActiveSection} />
        </Section>

        <Section label="Discover">
          <NavRow icon={BarChart3} label="Analytics" section="analytics" active={activeSection === "analytics"} onSelect={setActiveSection} />
          <NavRow icon={Store} label="Marketplace" section="marketplace" active={activeSection === "marketplace"} onSelect={setActiveSection} />
          <NavRow icon={Settings} label="Settings" section="settings" active={activeSection === "settings"} onSelect={setActiveSection} />
        </Section>
      </nav>
    </aside>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">{label}</p>
      {children}
    </div>
  );
}

function NavRow({
  icon: Icon,
  label,
  section,
  active,
  onSelect,
}: {
  icon: IconType;
  label: string;
  section: SectionId;
  active?: boolean;
  onSelect: (section: SectionId) => void;
}) {
  return (
    <button
      onClick={() => onSelect(section)}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors text-left",
        active ? "bg-emerald-700 text-white font-medium shadow-sm" : "text-slate-600 hover:bg-slate-100"
      )}
    >
      <Icon className={cn("w-[18px] h-[18px] shrink-0", active ? "text-white" : "text-slate-500")} />
      <span>{label}</span>
    </button>
  );
}

function ExpandableRow({
  icon: Icon,
  label,
  open,
  onToggle,
  children,
}: {
  icon: IconType;
  label: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-100 transition-colors text-left"
      >
        <Icon className="w-[18px] h-[18px] shrink-0 text-slate-500" />
        <span className="flex-1">{label}</span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>
      {open && <div className="mt-1 ml-5 pl-3 border-l border-slate-200 space-y-1">{children}</div>}
    </div>
  );
}

function SubRow({
  num,
  icon: Icon,
  label,
  section,
  active,
  onSelect,
}: {
  num: number;
  icon: IconType;
  label: string;
  section: SectionId;
  active?: boolean;
  onSelect: (section: SectionId) => void;
}) {
  return (
    <button
      onClick={() => onSelect(section)}
      className={cn(
        "w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm transition-colors text-left",
        active ? "bg-emerald-50 text-emerald-800 font-medium" : "text-slate-600 hover:bg-slate-100"
      )}
    >
      <span
        className={cn(
          "w-5 h-5 rounded-full text-[10px] font-medium flex items-center justify-center shrink-0",
          active ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
        )}
      >
        {num}
      </span>
      <Icon className={cn("w-4 h-4 shrink-0", active ? "text-emerald-600" : "text-slate-400")} />
      <span className="truncate">{label}</span>
    </button>
  );
}
