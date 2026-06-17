import React, { useState } from "react";
import { 
  CheckCircle2, 
  Clock, 
  FileEdit, 
  Globe, 
  Lock, 
  MessageSquare, 
  MoreVertical, 
  MousePointerClick, 
  Plus, 
  Search, 
  Activity,
  X,
  ExternalLink,
  Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

// --- Seed Data ---
const seedPages = [
  {
    id: "p1",
    name: "Employee Onboarding",
    route: "/onboarding",
    status: "Published",
    visibility: "Public",
    owner: { name: "Jordan Carter", initials: "JC" },
    updated: "1 week ago",
    usage: { opened: "2,910", completed: "81%" },
    x: 80,
    y: 120,
    connections: ["p2", "p6"]
  },
  {
    id: "p6",
    name: "Policy Knowledge Base",
    route: "/policies",
    status: "Draft",
    visibility: "Public",
    owner: { name: "Jordan Carter", initials: "JC" },
    updated: "2 weeks ago",
    x: 80,
    y: 340,
    connections: []
  },
  {
    id: "p2",
    name: "PTO Request Form",
    route: "/pto/request",
    status: "Published",
    visibility: "Internal",
    owner: { name: "Anh Nguyen", initials: "AN" },
    updated: "2h ago",
    usage: { opened: "1,284", submitted: "318", completed: "94%" },
    x: 460,
    y: 120,
    connections: ["p3", "p5"]
  },
  {
    id: "p5",
    name: "Team Balance Dashboard",
    route: "/pto/balances",
    status: "In review",
    visibility: "Internal",
    owner: { name: "Maya Patel", initials: "MP" },
    reviewer: "Anh Nguyen",
    comments: 1,
    updated: "3 days ago",
    x: 460,
    y: 340,
    connections: []
  },
  {
    id: "p3",
    name: "Manager Approvals",
    route: "/pto/approvals",
    status: "Published",
    visibility: "Internal",
    owner: { name: "Anh Nguyen", initials: "AN" },
    updated: "Yesterday",
    usage: { opened: "642", actioned: "287", metric: "4h median decision" },
    x: 840,
    y: 120,
    connections: ["p4"]
  },
  {
    id: "p4",
    name: "Compliance Summary",
    route: "/pto/compliance",
    status: "Draft",
    visibility: "Internal",
    owner: { name: "Maya Patel", initials: "MP" },
    updated: "5 days ago",
    x: 840,
    y: 340,
    connections: []
  }
];

// --- Helpers ---
function getStatusColor(status: string) {
  switch (status) {
    case "Published": return "bg-emerald-500";
    case "In review": return "bg-amber-500";
    case "Draft": return "bg-slate-400";
    default: return "bg-slate-300";
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case "Published": 
      return <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Published</Badge>;
    case "In review": 
      return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">In review</Badge>;
    case "Draft": 
      return <Badge variant="outline" className="bg-slate-100 text-slate-700 border-slate-200">Draft</Badge>;
    default:
      return null;
  }
}

// --- Components ---

function NodeCard({ page, isSelected, onClick }: { page: any, isSelected: boolean, onClick: () => void }) {
  return (
    <div 
      className={`absolute w-[280px] rounded-xl border bg-white shadow-sm transition-all cursor-pointer group ${
        isSelected 
          ? "border-[#13352c] ring-2 ring-[#3ad6c5]/30 shadow-md" 
          : "border-slate-200 hover:border-[#13352c]/30 hover:shadow-md"
      }`}
      style={{ left: page.x, top: page.y }}
      onClick={onClick}
    >
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${getStatusColor(page.status)}`} />
            <h3 className="font-semibold text-slate-900 leading-tight">{page.name}</h3>
          </div>
          {page.visibility === "Public" ? (
            <Globe className="w-4 h-4 text-slate-400 shrink-0" />
          ) : (
            <Lock className="w-4 h-4 text-slate-400 shrink-0" />
          )}
        </div>
        
        <div className="flex items-center justify-between mt-4">
          <div className="text-xs text-slate-500 font-mono bg-slate-100 px-2 py-1 rounded truncate max-w-[150px]">
            {page.route}
          </div>
          <div className="flex items-center gap-1.5">
            <Avatar className="w-6 h-6 border border-slate-200">
              <AvatarFallback className="text-[10px] bg-slate-50 text-slate-600">{page.owner.initials}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>
      
      {/* Node connectors */}
      <div className="absolute top-1/2 -right-3 w-3 h-[2px] bg-slate-200 -translate-y-1/2 hidden group-hover:block" />
      <div className="absolute top-1/2 -left-3 w-3 h-[2px] bg-slate-200 -translate-y-1/2 hidden group-hover:block" />
      <div className="absolute -bottom-3 left-1/2 w-[2px] h-3 bg-slate-200 -translate-x-1/2 hidden group-hover:block" />
    </div>
  );
}

function NewPageNode({ x, y }: { x: number, y: number }) {
  return (
    <div 
      className="absolute w-[280px] p-4 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 hover:bg-slate-50 hover:border-[#3ad6c5] transition-colors cursor-pointer flex flex-col items-center justify-center gap-2"
      style={{ left: x, top: y, height: '114px' }}
    >
      <div className="w-8 h-8 rounded-full bg-[#e2f8f6] text-[#13352c] flex items-center justify-center">
        <Plus className="w-4 h-4" />
      </div>
      <span className="font-medium text-slate-600">Create new page</span>
    </div>
  );
}

export function VisualSitemap() {
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const selectedPage = seedPages.find(p => p.id === selectedPageId);

  // SVG Connectors
  const renderConnectors = () => {
    return seedPages.flatMap(source => 
      source.connections.map(targetId => {
        const target = seedPages.find(p => p.id === targetId);
        if (!target) return null;

        // Path logic (assuming 280x114 card dimensions roughly)
        const startX = source.x + (target.x > source.x ? 280 : 140);
        const startY = source.y + (target.y > source.y ? 114 : 57);
        const endX = target.x + (target.x > source.x ? 0 : 140);
        const endY = target.y + (target.y > source.y ? 0 : 57);

        let d = "";
        if (target.y > source.y && target.x === source.x) {
          // Vertical line
          d = `M ${source.x + 140} ${source.y + 114} L ${target.x + 140} ${target.y}`;
        } else {
          // Horizontal with curve
          const cp1x = startX + 40;
          const cp1y = startY;
          const cp2x = endX - 40;
          const cp2y = endY;
          d = `M ${startX} ${startY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${endX} ${endY}`;
        }

        return (
          <path 
            key={`${source.id}-${target.id}`}
            d={d}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="2"
            strokeLinecap="round"
            className="transition-all duration-300"
          />
        );
      })
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans overflow-hidden">
      {/* App Header */}
      <header className="h-14 bg-[#13352c] text-white flex items-center px-6 shrink-0 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-[#3ad6c5] flex items-center justify-center text-[#13352c] font-bold text-sm">
            CB
          </div>
          <span className="font-semibold text-sm tracking-wide">Extensibility Studio</span>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <Button variant="ghost" className="text-slate-300 hover:text-white hover:bg-white/10">Help</Button>
          <Avatar className="w-8 h-8 border border-white/20">
            <AvatarFallback className="bg-white/10 text-white text-xs">HR</AvatarFallback>
          </Avatar>
        </div>
      </header>

      {/* Main Toolbar */}
      <div className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 z-10">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-semibold text-slate-800">Pages Flowmap</h1>
          <div className="h-6 w-px bg-slate-200" />
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input 
              placeholder="Find a page..." 
              className="w-[240px] pl-9 bg-slate-50 border-slate-200 focus-visible:ring-[#3ad6c5]" 
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="border-slate-200 text-slate-600 hover:bg-slate-50">
            <Activity className="w-4 h-4 mr-2" />
            View Analytics
          </Button>
          <Button className="bg-[#13352c] hover:bg-[#0f2a23] text-white">
            <Plus className="w-4 h-4 mr-2" />
            New Page
          </Button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 relative overflow-hidden flex">
        <div className="flex-1 relative overflow-auto bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px]">
          {/* Map Container */}
          <div className="w-[1200px] h-[800px] relative">
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#cbd5e1" />
                </marker>
              </defs>
              {renderConnectors()}
              
              {/* Connector to New Page */}
              <path 
                d="M 220 234 L 220 550" 
                fill="none" 
                stroke="#cbd5e1" 
                strokeWidth="2" 
                strokeDasharray="4 4" 
              />
            </svg>

            {seedPages.map(page => (
              <NodeCard 
                key={page.id} 
                page={page} 
                isSelected={selectedPageId === page.id}
                onClick={() => setSelectedPageId(page.id)}
              />
            ))}

            <NewPageNode x={80} y={550} />
          </div>
        </div>

        {/* Side Panel (Details) */}
        {selectedPage && (
          <div className="w-[360px] bg-white border-l border-slate-200 shadow-xl flex flex-col animate-in slide-in-from-right-8 z-20">
            <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200 shrink-0">
              <h2 className="font-semibold text-slate-800">Page Details</h2>
              <Button variant="ghost" size="icon" onClick={() => setSelectedPageId(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-xl font-semibold text-[#13352c]">{selectedPage.name}</h3>
                  {getStatusBadge(selectedPage.status)}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500 font-mono bg-slate-50 p-2 rounded border border-slate-100">
                  <Globe className="w-4 h-4 text-slate-400" />
                  {selectedPage.route}
                  <ExternalLink className="w-3 h-3 ml-auto text-slate-400 cursor-pointer hover:text-[#13352c]" />
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">About</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-slate-500 mb-1">Owner</div>
                    <div className="flex items-center gap-2">
                      <Avatar className="w-6 h-6">
                        <AvatarFallback className="text-[10px] bg-slate-100">{selectedPage.owner.initials}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium text-slate-700">{selectedPage.owner.name}</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 mb-1">Visibility</div>
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      {selectedPage.visibility === "Public" ? <Globe className="w-4 h-4 text-slate-400" /> : <Lock className="w-4 h-4 text-slate-400" />}
                      {selectedPage.visibility}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 mb-1">Last Updated</div>
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {selectedPage.updated}
                    </div>
                  </div>
                </div>
              </div>

              {selectedPage.status === "Published" && selectedPage.usage && (
                <div className="space-y-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Usage (Last 30 days)</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <div className="text-2xl font-semibold text-[#13352c]">{selectedPage.usage.opened}</div>
                      <div className="text-xs text-slate-500 mt-1">Sessions opened</div>
                    </div>
                    {selectedPage.usage.completed && (
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <div className="text-2xl font-semibold text-[#13352c]">{selectedPage.usage.completed}</div>
                        <div className="text-xs text-slate-500 mt-1">Completion rate</div>
                      </div>
                    )}
                    {selectedPage.usage.submitted && (
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <div className="text-2xl font-semibold text-[#13352c]">{selectedPage.usage.submitted}</div>
                        <div className="text-xs text-slate-500 mt-1">Forms submitted</div>
                      </div>
                    )}
                    {selectedPage.usage.actioned && (
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <div className="text-2xl font-semibold text-[#13352c]">{selectedPage.usage.actioned}</div>
                        <div className="text-xs text-slate-500 mt-1">Requests actioned</div>
                      </div>
                    )}
                    {selectedPage.usage.metric && (
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 col-span-2">
                        <div className="text-lg font-semibold text-[#13352c]">{selectedPage.usage.metric}</div>
                        <div className="text-xs text-slate-500 mt-1">Performance metric</div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {selectedPage.status === "In review" && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2 text-amber-800 font-medium text-sm">
                    <Clock className="w-4 h-4" />
                    Review Pending
                  </div>
                  <div className="text-sm text-amber-700">
                    Assigned to {selectedPage.reviewer}.
                  </div>
                  {selectedPage.comments && (
                    <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-100/50 p-2 rounded">
                      <MessageSquare className="w-4 h-4" />
                      {selectedPage.comments} open comment
                    </div>
                  )}
                  <Button variant="outline" className="w-full bg-white border-amber-200 text-amber-800 hover:bg-amber-100">
                    View Feedback
                  </Button>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-slate-200 space-y-3 shrink-0 bg-slate-50">
              <Button className="w-full bg-[#13352c] hover:bg-[#0f2a23] text-white">
                <FileEdit className="w-4 h-4 mr-2" />
                Open in Editor
              </Button>
              {selectedPage.status === "Draft" && (
                <Button variant="outline" className="w-full border-slate-200 text-slate-600 hover:bg-slate-100">
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Submit for Review
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
