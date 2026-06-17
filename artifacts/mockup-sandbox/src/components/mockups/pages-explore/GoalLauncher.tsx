import React, { useState } from 'react';
import { 
  Sparkles, 
  Search, 
  Plus, 
  FileText, 
  LayoutDashboard, 
  BookOpen, 
  ArrowRight, 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  MoreHorizontal,
  ChevronRight,
  Send,
  Users,
  Eye,
  Activity,
  Zap,
  Bot
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

// Types
type PageStatus = 'Draft' | 'In review' | 'Published';
type PageVisibility = 'Public' | 'Internal';

interface PageData {
  id: string;
  name: string;
  route: string;
  status: PageStatus;
  visibility: PageVisibility;
  ownerName: string;
  ownerInitials: string;
  updatedAt: string;
  usage?: {
    opened?: number;
    submitted?: number;
    completedPercent?: number;
    actioned?: number;
    medianDecision?: string;
  };
  reviewInfo?: {
    reviewer: string;
    openComments: number;
  };
}

// Seed Data
const PAGES: PageData[] = [
  {
    id: '1',
    name: 'PTO Request Form',
    route: '/pto/request',
    status: 'Published',
    visibility: 'Internal',
    ownerName: 'Anh Nguyen',
    ownerInitials: 'AN',
    updatedAt: '2h ago',
    usage: { opened: 1284, submitted: 318, completedPercent: 94 }
  },
  {
    id: '2',
    name: 'Manager Approvals',
    route: '/pto/approvals',
    status: 'Published',
    visibility: 'Internal',
    ownerName: 'Anh Nguyen',
    ownerInitials: 'AN',
    updatedAt: 'Yesterday',
    usage: { opened: 642, actioned: 287, medianDecision: '4h' }
  },
  {
    id: '3',
    name: 'Team Balance Dashboard',
    route: '/pto/balances',
    status: 'In review',
    visibility: 'Internal',
    ownerName: 'Maya Patel',
    ownerInitials: 'MP',
    updatedAt: '3 days ago',
    reviewInfo: { reviewer: 'Anh Nguyen', openComments: 1 }
  },
  {
    id: '4',
    name: 'Compliance Summary',
    route: '/pto/compliance',
    status: 'Draft',
    visibility: 'Internal',
    ownerName: 'Maya Patel',
    ownerInitials: 'MP',
    updatedAt: '5 days ago'
  },
  {
    id: '5',
    name: 'Employee Onboarding',
    route: '/onboarding',
    status: 'Published',
    visibility: 'Public',
    ownerName: 'Jordan Carter',
    ownerInitials: 'JC',
    updatedAt: '1 week ago',
    usage: { opened: 2910, completedPercent: 81 }
  },
  {
    id: '6',
    name: 'Policy Knowledge Base',
    route: '/policies',
    status: 'Draft',
    visibility: 'Public',
    ownerName: 'Jordan Carter',
    ownerInitials: 'JC',
    updatedAt: '2 weeks ago'
  }
];

// Helper to render status badge
const StatusBadge = ({ status }: { status: PageStatus }) => {
  const styles = {
    'Published': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'In review': 'bg-amber-100 text-amber-800 border-amber-200',
    'Draft': 'bg-slate-100 text-slate-800 border-slate-200'
  };
  
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}>
      {status === 'Published' && <CheckCircle2 className="w-3 h-3 mr-1" />}
      {status === 'In review' && <Clock className="w-3 h-3 mr-1" />}
      {status === 'Draft' && <FileText className="w-3 h-3 mr-1" />}
      {status}
    </span>
  );
};

export function GoalLauncher() {
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredPages = PAGES.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.route.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* App Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-[#13352c] text-white flex items-center justify-center font-bold text-sm">
              CB
            </div>
            <span className="font-semibold text-sm tracking-tight text-[#13352c]">Extensibility Studio</span>
            <span className="text-slate-300 mx-2">/</span>
            <span className="text-sm text-slate-600">Pages</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className="text-slate-500 hover:text-slate-900">Documentation</Button>
            <Avatar className="h-8 w-8 border border-slate-200">
              <AvatarFallback className="bg-[#e2f8f6] text-[#13352c] text-xs font-medium">AN</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12 pb-24 space-y-12">
        
        {/* SECTION 1: The Goal Launcher */}
        <section className="space-y-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-[#13352c]">
              What do you want to build?
            </h1>
            <p className="text-lg text-slate-500 max-w-xl mx-auto">
              Describe your goal, or start with a common template. We'll set up the page for you.
            </p>
          </div>

          <div className="max-w-2xl mx-auto relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-[#3ad6c5]/20 to-[#13352c]/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative bg-white rounded-2xl shadow-sm border border-slate-200 p-2 flex items-center focus-within:ring-2 focus-within:ring-[#3ad6c5] focus-within:border-transparent transition-all">
              <Bot className="w-6 h-6 text-[#13352c] ml-3" />
              <input 
                type="text" 
                placeholder="e.g., 'A form to let employees request new equipment'" 
                className="flex-1 bg-transparent border-none focus:ring-0 text-lg px-4 py-3 placeholder:text-slate-400"
              />
              <Button className="bg-[#13352c] hover:bg-[#13352c]/90 text-white rounded-xl px-6 h-12">
                <Sparkles className="w-4 h-4 mr-2" />
                Generate
              </Button>
            </div>
          </div>

          <div className="pt-6">
            <p className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-4">Or start from a template</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
              <button className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-white hover:border-[#3ad6c5] hover:shadow-md transition-all group">
                <div className="p-2.5 rounded-lg bg-[#e2f8f6] text-[#13352c] group-hover:bg-[#3ad6c5] group-hover:text-white transition-colors">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 group-hover:text-[#13352c]">Collect a request</h3>
                  <p className="text-sm text-slate-500 mt-1">Forms with approval routing</p>
                </div>
              </button>
              
              <button className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-white hover:border-[#3ad6c5] hover:shadow-md transition-all group">
                <div className="p-2.5 rounded-lg bg-[#e2f8f6] text-[#13352c] group-hover:bg-[#3ad6c5] group-hover:text-white transition-colors">
                  <LayoutDashboard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 group-hover:text-[#13352c]">Show a dashboard</h3>
                  <p className="text-sm text-slate-500 mt-1">Metrics and data views</p>
                </div>
              </button>
              
              <button className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-white hover:border-[#3ad6c5] hover:shadow-md transition-all group">
                <div className="p-2.5 rounded-lg bg-[#e2f8f6] text-[#13352c] group-hover:bg-[#3ad6c5] group-hover:text-white transition-colors">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 group-hover:text-[#13352c]">Share knowledge</h3>
                  <p className="text-sm text-slate-500 mt-1">Policies and static content</p>
                </div>
              </button>
            </div>
          </div>
        </section>


        {/* SECTION 2: Smart Next Steps (Action-oriented for existing work) */}
        <section className="space-y-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150 ease-out fill-mode-both">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              Needs your attention
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Attention Card 1 - In Review */}
            <div className="bg-white rounded-xl border border-amber-200 p-5 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-amber-400" />
              <div className="flex justify-between items-start mb-3">
                <StatusBadge status="In review" />
                <span className="text-xs text-slate-400 font-medium">3 days ago</span>
              </div>
              <h3 className="font-semibold text-lg text-slate-900 mb-1">Team Balance Dashboard</h3>
              <p className="text-sm text-slate-600 mb-4 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-slate-400" />
                1 open comment from <span className="font-medium text-slate-900">Maya Patel</span>
              </p>
              <div className="flex gap-2">
                <Button size="sm" className="bg-amber-100 hover:bg-amber-200 text-amber-900 border-none shadow-none">
                  Review changes
                </Button>
                <Button size="sm" variant="ghost" className="text-slate-500">
                  Dismiss
                </Button>
              </div>
            </div>

            {/* Attention Card 2 - Drafts ready */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-slate-300" />
              <div className="flex justify-between items-start mb-3">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                  <FileText className="w-3 h-3 mr-1" />
                  2 Drafts
                </span>
              </div>
              <h3 className="font-semibold text-lg text-slate-900 mb-1">Ready for review?</h3>
              <p className="text-sm text-slate-600 mb-4">
                You have 2 drafts that haven't been updated in over 5 days.
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="text-slate-700">
                  View drafts
                </Button>
              </div>
            </div>
          </div>
        </section>


        {/* SECTION 3: Your Pages (Demoted, compact list) */}
        <section className="space-y-4 pt-8 border-t border-slate-200 animate-in fade-in slide-in-from-bottom-12 duration-700 delay-300 ease-out fill-mode-both">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-slate-900">Your pages</h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Find a page..." 
                className="pl-9 bg-white"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="divide-y divide-slate-100">
              {filteredPages.map((page) => (
                <div key={page.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group cursor-pointer">
                  
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      page.status === 'Published' ? 'bg-emerald-50 text-emerald-600' :
                      page.status === 'In review' ? 'bg-amber-50 text-amber-600' :
                      'bg-slate-100 text-slate-500'
                    }`}>
                      {page.status === 'Published' ? <CheckCircle2 className="w-5 h-5" /> : 
                       page.status === 'In review' ? <Clock className="w-5 h-5" /> : 
                       <FileText className="w-5 h-5" />}
                    </div>
                    
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-slate-900 truncate group-hover:text-[#13352c] transition-colors">{page.name}</h4>
                        <StatusBadge status={page.status} />
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="font-mono text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 truncate max-w-[120px] sm:max-w-none">{page.route}</span>
                        <span className="flex items-center gap-1">
                          {page.visibility === 'Public' ? <Eye className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                          {page.visibility}
                        </span>
                        <span className="flex items-center gap-1">
                          <Avatar className="w-4 h-4 border border-slate-200">
                            <AvatarFallback className="bg-slate-200 text-[8px] text-slate-700">{page.ownerInitials}</AvatarFallback>
                          </Avatar>
                          {page.ownerName}
                        </span>
                        <span className="hidden sm:inline">· {page.updatedAt}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 ml-4">
                    {/* Light usage signals for published pages */}
                    {page.status === 'Published' && page.usage && (
                      <div className="hidden md:flex flex-col items-end text-xs text-slate-500">
                        <span className="flex items-center gap-1 font-medium text-slate-700">
                          <Activity className="w-3 h-3 text-[#3ad6c5]" />
                          {page.usage.opened?.toLocaleString()} views
                        </span>
                        {page.usage.completedPercent ? (
                          <span>{page.usage.completedPercent}% completion</span>
                        ) : (
                          <span>{page.usage.medianDecision} median time</span>
                        )}
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-900">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" className="h-8 bg-white group-hover:border-[#3ad6c5] group-hover:text-[#13352c]">
                        Open
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                  
                </div>
              ))}
              
              {filteredPages.length === 0 && (
                <div className="p-8 text-center text-slate-500">
                  No pages found matching "{searchQuery}"
                </div>
              )}
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
