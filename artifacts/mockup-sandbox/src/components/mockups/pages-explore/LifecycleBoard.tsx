import React, { useState } from "react";
import { 
  Plus, 
  Search, 
  Layout, 
  Settings, 
  UserCircle, 
  Bell,
  MoreVertical,
  ExternalLink,
  MessageSquare,
  BarChart2,
  FileEdit,
  Send,
  Eye,
  Lock,
  Globe,
  Clock,
  ArrowRight
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";

// --- Seed Data ---

type PageVisibility = "Internal" | "Public";
type PageStatus = "Draft" | "In review" | "Published";

interface PageData {
  id: string;
  name: string;
  route: string;
  status: PageStatus;
  visibility: PageVisibility;
  ownerName: string;
  ownerInitials: string;
  updatedAt: string;
  usage?: string;
  reviewInfo?: string;
}

const seedData: PageData[] = [
  {
    id: "1",
    name: "PTO Request Form",
    route: "/pto/request",
    status: "Published",
    visibility: "Internal",
    ownerName: "Anh Nguyen",
    ownerInitials: "AN",
    updatedAt: "2h ago",
    usage: "1,284 opened, 318 submitted, 94% completed",
  },
  {
    id: "2",
    name: "Manager Approvals",
    route: "/pto/approvals",
    status: "Published",
    visibility: "Internal",
    ownerName: "Anh Nguyen",
    ownerInitials: "AN",
    updatedAt: "Yesterday",
    usage: "642 opened, 287 actioned, 4h median decision",
  },
  {
    id: "3",
    name: "Team Balance Dashboard",
    route: "/pto/balances",
    status: "In review",
    visibility: "Internal",
    ownerName: "Maya Patel",
    ownerInitials: "MP",
    updatedAt: "3 days ago",
    reviewInfo: "Reviewer: Anh Nguyen · 1 open comment",
  },
  {
    id: "4",
    name: "Compliance Summary",
    route: "/pto/compliance",
    status: "Draft",
    visibility: "Internal",
    ownerName: "Maya Patel",
    ownerInitials: "MP",
    updatedAt: "5 days ago",
  },
  {
    id: "5",
    name: "Employee Onboarding",
    route: "/onboarding",
    status: "Published",
    visibility: "Public",
    ownerName: "Jordan Carter",
    ownerInitials: "JC",
    updatedAt: "1 week ago",
    usage: "2,910 opened, 81% completed",
  },
  {
    id: "6",
    name: "Policy Knowledge Base",
    route: "/policies",
    status: "Draft",
    visibility: "Public",
    ownerName: "Jordan Carter",
    ownerInitials: "JC",
    updatedAt: "2 weeks ago",
  },
];

// --- Theme Config ---
// Using UKG brand colors:
// Primary deep forest green: #13352c (closest standard tailwind would be a custom hex, we'll use inline styles or custom config, let's use exact hex where needed)
const themeColors = {
  primary: "#13352c",
  primaryHover: "#0e2922",
  accentMint: "#3ad6c5",
  accentMintLight: "#e2f8f6",
  statusPublished: "#10b981", // emerald
  statusReview: "#f59e0b", // amber
  statusDraft: "#64748b", // slate
};

// --- Components ---

function PageCard({ page }: { page: PageData }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 hover:shadow-md transition-shadow group flex flex-col gap-3">
      {/* Header: Name and Visibility */}
      <div className="flex justify-between items-start gap-2">
        <div>
          <h4 className="font-semibold text-slate-900 group-hover:text-[#13352c] transition-colors line-clamp-1">{page.name}</h4>
          <p className="text-xs text-slate-500 font-mono mt-0.5">{page.route}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-2 text-slate-400 hover:text-slate-600">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem>
              <FileEdit className="mr-2 h-4 w-4" /> Edit details
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Layout className="mr-2 h-4 w-4" /> Open builder
            </DropdownMenuItem>
            {page.status === "Published" && (
              <DropdownMenuItem>
                <ExternalLink className="mr-2 h-4 w-4" /> View live
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Badges / Meta info */}
      <div className="flex items-center gap-2 text-xs">
        <Badge variant="secondary" className="bg-slate-100 text-slate-600 hover:bg-slate-200 font-normal">
          {page.visibility === "Public" ? <Globe className="mr-1 h-3 w-3" /> : <Lock className="mr-1 h-3 w-3" />}
          {page.visibility}
        </Badge>
        <div className="flex items-center text-slate-500 ml-auto">
          <Clock className="mr-1 h-3 w-3" />
          {page.updatedAt}
        </div>
      </div>

      {/* Context specific data (usage or review info) */}
      {(page.usage || page.reviewInfo) && (
        <div className="text-xs text-slate-600 bg-slate-50 p-2 rounded-md border border-slate-100 flex items-start gap-2">
          {page.status === "Published" ? (
             <BarChart2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
             <MessageSquare className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          )}
          <span className="leading-snug">{page.usage || page.reviewInfo}</span>
        </div>
      )}

      {/* Footer: Owner and Primary Action */}
      <div className="flex items-center justify-between pt-2 mt-auto border-t border-slate-100">
        <div className="flex items-center gap-2" title={page.ownerName}>
          <Avatar className="h-6 w-6">
            <AvatarFallback className="text-[10px] bg-slate-200 text-slate-700">{page.ownerInitials}</AvatarFallback>
          </Avatar>
        </div>

        {/* Primary Action Button */}
        <div>
          {page.status === "Draft" && (
            <Button size="sm" variant="ghost" className="h-7 text-xs font-medium text-slate-600 hover:text-[#13352c] hover:bg-[#e2f8f6]">
              Send for review <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
          )}
          {page.status === "In review" && (
            <Button size="sm" variant="ghost" className="h-7 text-xs font-medium text-amber-700 hover:text-amber-800 hover:bg-amber-50">
              Review changes <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
          )}
          {page.status === "Published" && (
            <Button size="sm" variant="ghost" className="h-7 text-xs font-medium text-[#13352c] hover:bg-[#e2f8f6]">
              Edit <FileEdit className="ml-1 h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function LifecycleBoard() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPages = seedData.filter(page => 
    page.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    page.route.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const drafts = filteredPages.filter(p => p.status === "Draft");
  const inReview = filteredPages.filter(p => p.status === "In review");
  const published = filteredPages.filter(p => p.status === "Published");

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* App Header */}
      <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded bg-[#13352c] text-white font-bold text-sm">
            CB
          </div>
          <span className="font-semibold text-slate-800">Extensibility Studio</span>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-slate-500 hover:text-slate-700">
            <Bell className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-slate-500 hover:text-slate-700">
            <Settings className="h-5 w-5" />
          </Button>
          <Avatar className="h-8 w-8 cursor-pointer">
            <AvatarFallback className="bg-[#e2f8f6] text-[#13352c]">JD</AvatarFallback>
          </Avatar>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden flex flex-col">
        {/* Page Header */}
        <div className="px-8 py-6 shrink-0">
          <div className="flex items-end justify-between max-w-7xl mx-auto">
            <div>
              <h1 className="text-2xl font-bold text-[#13352c] mb-1">Pages Lifecycle</h1>
              <p className="text-slate-500">Track and manage the progress of your application screens.</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <Input 
                  placeholder="Search pages..." 
                  className="pl-9 bg-white border-slate-200" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button style={{ backgroundColor: themeColors.primary, color: 'white' }} className="hover:bg-opacity-90">
                <Plus className="mr-2 h-4 w-4" /> New Page
              </Button>
            </div>
          </div>
        </div>

        {/* Kanban Board */}
        <div className="flex-1 overflow-x-auto px-8 pb-8">
          <div className="max-w-7xl mx-auto h-full flex gap-6 items-start min-w-[900px]">
            
            {/* Column 1: Drafts */}
            <div className="flex-1 flex flex-col max-h-full">
              <div className="mb-4 shrink-0">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full bg-slate-400"></div>
                  <h2 className="font-semibold text-slate-800 text-lg">Drafts</h2>
                  <span className="text-xs font-medium text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full">{drafts.length}</span>
                </div>
                <p className="text-sm text-slate-500">Work in progress, only visible to builders.</p>
              </div>
              <ScrollArea className="flex-1 -mx-2 px-2">
                <div className="flex flex-col gap-3 pb-4">
                  {drafts.map(page => (
                    <PageCard key={page.id} page={page} />
                  ))}
                  {drafts.length === 0 && (
                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-slate-500 text-sm bg-slate-50/50">
                      No draft pages
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>

            {/* Column 2: In Review */}
            <div className="flex-1 flex flex-col max-h-full">
              <div className="mb-4 shrink-0">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                  <h2 className="font-semibold text-slate-800 text-lg">In review</h2>
                  <span className="text-xs font-medium text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full">{inReview.length}</span>
                </div>
                <p className="text-sm text-slate-500">Pending approval before going live.</p>
              </div>
              <ScrollArea className="flex-1 -mx-2 px-2">
                <div className="flex flex-col gap-3 pb-4">
                  {inReview.map(page => (
                    <PageCard key={page.id} page={page} />
                  ))}
                  {inReview.length === 0 && (
                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-slate-500 text-sm bg-slate-50/50">
                      No pages in review
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>

            {/* Column 3: Published */}
            <div className="flex-1 flex flex-col max-h-full">
              <div className="mb-4 shrink-0">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  <h2 className="font-semibold text-slate-800 text-lg">Published</h2>
                  <span className="text-xs font-medium text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full">{published.length}</span>
                </div>
                <p className="text-sm text-slate-500">Live and available to your organization.</p>
              </div>
              <ScrollArea className="flex-1 -mx-2 px-2">
                <div className="flex flex-col gap-3 pb-4">
                  {published.map(page => (
                    <PageCard key={page.id} page={page} />
                  ))}
                  {published.length === 0 && (
                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-slate-500 text-sm bg-slate-50/50">
                      No published pages
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
