import { useState } from "react";
import { cn } from "@/lib/utils";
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
  History,
  Pin,
} from "lucide-react";

type IconType = typeof LayoutGrid;

export function Sidebar() {
  const [dataServicesOpen, setDataServicesOpen] = useState(true);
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
          <NavRow icon={LayoutGrid} label="Home" />
        </div>

        <Section label="Build">
          <NavRow icon={Puzzle} label="Extensions" />
          <NavRow icon={Database} label="Asset Registry" active />
          <NavRow icon={Files} label="Pages" />
          <NavRow icon={Scale} label="Rule Manager" />
          <NavRow icon={Bot} label="AI Agents" />
          <NavRow icon={FunctionSquare} label="Functions" />
          <ExpandableRow
            icon={Server}
            label="Data Services"
            open={dataServicesOpen}
            onToggle={() => setDataServicesOpen((v) => !v)}
          >
            <SubRow num={1} icon={Table2} label="Extension Tables" />
            <SubRow num={2} icon={GitBranch} label="Pipelines" />
            <SubRow num={3} icon={LayoutPanelTop} label="Custom Views" />
            <SubRow num={4} icon={Network} label="Unified Data Context" />
          </ExpandableRow>
        </Section>

        <Section label="Operate">
          <NavRow icon={PlayCircle} label="Executions" />
          <ExpandableRow
            icon={Rocket}
            label="Deployment"
            open={deploymentOpen}
            onToggle={() => setDeploymentOpen((v) => !v)}
          >
            <SubRow num={1} icon={Boxes} label="Environments" />
            <SubRow num={2} icon={History} label="Release History" />
          </ExpandableRow>
          <NavRow icon={Bell} label="Notifications" />
        </Section>

        <Section label="Discover">
          <NavRow icon={BarChart3} label="Analytics" />
          <NavRow icon={Store} label="Marketplace" />
          <NavRow icon={Settings} label="Settings" />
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

function NavRow({ icon: Icon, label, active }: { icon: IconType; label: string; active?: boolean }) {
  return (
    <button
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

function SubRow({ num, icon: Icon, label }: { num: number; icon: IconType; label: string }) {
  return (
    <button className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm text-slate-600 hover:bg-slate-100 transition-colors text-left">
      <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-medium flex items-center justify-center shrink-0">
        {num}
      </span>
      <Icon className="w-4 h-4 shrink-0 text-slate-400" />
      <span className="truncate">{label}</span>
    </button>
  );
}
