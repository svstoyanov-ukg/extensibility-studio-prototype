import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Layout, 
  Settings2, 
  MoreVertical, 
  Globe2, 
  Lock, 
  MessageSquare,
  BarChart3,
  FileText,
  ListTodo,
  CheckCircle2,
  Users,
  Eye,
  Edit3
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

// --- SEED DATA ---
type PageStatus = 'Published' | 'In review' | 'Draft';
type Visibility = 'Public' | 'Internal';

interface PageData {
  id: string;
  name: string;
  route: string;
  status: PageStatus;
  visibility: Visibility;
  ownerName: string;
  ownerInitials: string;
  updatedAt: string;
  usage?: string;
  reviewInfo?: string;
  thumbnailType: 'form' | 'dashboard' | 'checklist' | 'document' | 'kanban';
}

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
    usage: '1,284 opened • 318 submitted • 94% completed',
    thumbnailType: 'form'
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
    usage: '642 opened • 287 actioned • 4h median decision',
    thumbnailType: 'kanban'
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
    reviewInfo: 'Reviewer: Anh Nguyen • 1 open comment',
    thumbnailType: 'dashboard'
  },
  {
    id: '4',
    name: 'Compliance Summary',
    route: '/pto/compliance',
    status: 'Draft',
    visibility: 'Internal',
    ownerName: 'Maya Patel',
    ownerInitials: 'MP',
    updatedAt: '5 days ago',
    thumbnailType: 'document'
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
    usage: '2,910 opened • 81% completed',
    thumbnailType: 'checklist'
  },
  {
    id: '6',
    name: 'Policy Knowledge Base',
    route: '/policies',
    status: 'Draft',
    visibility: 'Public',
    ownerName: 'Jordan Carter',
    ownerInitials: 'JC',
    updatedAt: '2 weeks ago',
    thumbnailType: 'document'
  }
];

// --- THUMBNAIL SKETCHES ---
const ThumbnailForm = () => (
  <div className="w-full h-full bg-white p-3 flex flex-col gap-2 rounded-t-lg shadow-sm border border-slate-100">
    <div className="w-1/3 h-2 bg-slate-200 rounded-full mb-1"></div>
    <div className="w-full h-8 bg-slate-50 rounded border border-slate-100"></div>
    <div className="flex gap-2">
      <div className="w-1/2 h-8 bg-slate-50 rounded border border-slate-100"></div>
      <div className="w-1/2 h-8 bg-slate-50 rounded border border-slate-100"></div>
    </div>
    <div className="w-full h-16 bg-slate-50 rounded border border-slate-100 mt-1"></div>
    <div className="w-1/4 h-6 bg-[#3ad6c5] rounded mt-auto opacity-80"></div>
  </div>
);

const ThumbnailDashboard = () => (
  <div className="w-full h-full bg-slate-50 p-2 flex flex-col gap-2 rounded-t-lg shadow-sm border border-slate-100">
    <div className="flex gap-2 h-1/3">
      <div className="flex-1 bg-white rounded border border-slate-100 p-1.5 flex flex-col justify-between">
        <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
        </div>
        <div className="w-2/3 h-1.5 bg-slate-200 rounded-full"></div>
      </div>
      <div className="flex-1 bg-white rounded border border-slate-100 p-1.5 flex flex-col justify-between">
        <div className="w-4 h-4 rounded-full bg-blue-100 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
        </div>
        <div className="w-1/2 h-1.5 bg-slate-200 rounded-full"></div>
      </div>
      <div className="flex-1 bg-white rounded border border-slate-100 p-1.5 flex flex-col justify-between">
        <div className="w-4 h-4 rounded-full bg-amber-100 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-amber-500"></div>
        </div>
        <div className="w-3/4 h-1.5 bg-slate-200 rounded-full"></div>
      </div>
    </div>
    <div className="flex-1 bg-white rounded border border-slate-100 flex items-end p-2 gap-1.5">
      {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
        <div key={i} className="flex-1 bg-slate-200 rounded-t-sm" style={{ height: `${h}%` }}></div>
      ))}
    </div>
  </div>
);

const ThumbnailChecklist = () => (
  <div className="w-full h-full bg-white p-3 flex flex-col gap-2.5 rounded-t-lg shadow-sm border border-slate-100">
    <div className="w-1/2 h-2.5 bg-slate-200 rounded-full mb-1"></div>
    {[1, 2, 3, 4].map(i => (
      <div key={i} className="flex items-center gap-2">
        <div className={`w-3.5 h-3.5 rounded-sm border flex-shrink-0 ${i <= 2 ? 'bg-[#3ad6c5] border-[#3ad6c5]' : 'border-slate-200'}`}></div>
        <div className="flex flex-col gap-1 w-full">
          <div className={`h-1.5 rounded-full ${i <= 2 ? 'bg-slate-300 w-3/4' : 'bg-slate-200 w-full'}`}></div>
        </div>
      </div>
    ))}
  </div>
);

const ThumbnailDocument = () => (
  <div className="w-full h-full bg-slate-50 p-3 flex justify-center items-center rounded-t-lg shadow-sm border border-slate-100">
    <div className="w-2/3 h-full bg-white rounded shadow-sm border border-slate-200 p-2 flex flex-col gap-1.5">
      <div className="w-3/4 h-2 bg-slate-300 rounded-full mb-1"></div>
      <div className="w-full h-1 bg-slate-100 rounded-full"></div>
      <div className="w-full h-1 bg-slate-100 rounded-full"></div>
      <div className="w-5/6 h-1 bg-slate-100 rounded-full"></div>
      <div className="w-full h-16 bg-slate-50 rounded mt-1"></div>
      <div className="w-full h-1 bg-slate-100 rounded-full mt-1"></div>
      <div className="w-4/5 h-1 bg-slate-100 rounded-full"></div>
    </div>
  </div>
);

const ThumbnailKanban = () => (
  <div className="w-full h-full bg-slate-50 p-2 flex gap-2 rounded-t-lg shadow-sm border border-slate-100">
    {[1, 2, 3].map(col => (
      <div key={col} className="flex-1 flex flex-col gap-1.5">
        <div className="w-1/2 h-1.5 bg-slate-300 rounded-full mb-0.5"></div>
        {col === 1 && [1, 2].map(i => <div key={i} className="w-full h-10 bg-white rounded shadow-sm border border-slate-100"></div>)}
        {col === 2 && [1, 2, 3].map(i => <div key={i} className="w-full h-12 bg-white rounded shadow-sm border border-slate-100"></div>)}
        {col === 3 && [1].map(i => <div key={i} className="w-full h-16 bg-white rounded shadow-sm border border-slate-100"></div>)}
      </div>
    ))}
  </div>
);

const getThumbnail = (type: PageData['thumbnailType']) => {
  switch (type) {
    case 'form': return <ThumbnailForm />;
    case 'dashboard': return <ThumbnailDashboard />;
    case 'checklist': return <ThumbnailChecklist />;
    case 'document': return <ThumbnailDocument />;
    case 'kanban': return <ThumbnailKanban />;
    default: return <ThumbnailForm />;
  }
};

const getStatusColor = (status: PageStatus) => {
  switch (status) {
    case 'Published': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'In review': return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Draft': return 'bg-slate-100 text-slate-800 border-slate-200';
  }
};

// --- COMPONENTS ---

export function VisualGallery() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const filteredPages = PAGES.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.route.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' ? true : p.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-900">
      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="flex h-14 items-center px-4 md:px-6 justify-between max-w-[1600px] mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-[#13352c] text-white flex items-center justify-center font-bold text-sm tracking-tight shadow-sm">
              CB
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-semibold text-slate-800 tracking-tight">Extensibility Studio</span>
              <span className="text-slate-400 text-sm hidden sm:inline-block">/</span>
              <span className="text-slate-600 text-sm hidden sm:inline-block font-medium">Pages</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-medium text-xs">
              JD
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-[1600px] mx-auto p-4 md:p-8">
        
        {/* PAGE HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">Pages</h1>
            <p className="text-slate-500 max-w-xl text-base">
              Design the screens your employees will use. Combine forms, dashboards, and views to build your extension.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50">
              <Settings2 className="w-4 h-4 mr-2" />
              Settings
            </Button>
            <Button className="bg-[#13352c] hover:bg-[#0f2a23] text-white shadow-sm transition-all">
              <Plus className="w-4 h-4 mr-2" />
              New Page
            </Button>
          </div>
        </div>

        {/* CONTROLS */}
        <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center gap-3 mb-8">
          <Tabs defaultValue="All" className="w-full sm:w-auto" onValueChange={setFilter}>
            <TabsList className="bg-slate-100 p-1 h-10 w-full sm:w-auto grid grid-cols-4 sm:flex">
              <TabsTrigger value="All" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm">All</TabsTrigger>
              <TabsTrigger value="Published" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm">Published</TabsTrigger>
              <TabsTrigger value="In review" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm">In Review</TabsTrigger>
              <TabsTrigger value="Draft" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm">Drafts</TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="relative w-full sm:max-w-xs sm:ml-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input 
              placeholder="Find a page..." 
              className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-[#3ad6c5] h-10 w-full transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* GALLERY GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
          
          {/* NEW PAGE CARD */}
          {(filter === 'All' && !search) && (
            <button className="group relative flex flex-col h-[280px] rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-[#3ad6c5]/50 transition-all text-left items-center justify-center p-6 text-slate-500 hover:text-[#13352c]">
              <div className="w-12 h-12 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform group-hover:border-[#3ad6c5] group-hover:text-[#3ad6c5]">
                <Plus className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg mb-1">Create new page</h3>
              <p className="text-sm text-center opacity-80">Start from a template or build from scratch</p>
            </button>
          )}

          {/* PAGE CARDS */}
          {filteredPages.map(page => (
            <div key={page.id} className="group relative flex flex-col h-[280px] bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden focus-within:ring-2 focus-within:ring-[#3ad6c5] focus-within:border-transparent">
              
              {/* THUMBNAIL AREA */}
              <div className="h-[140px] bg-slate-100 relative overflow-hidden flex items-end justify-center px-6 pt-6 group-hover:bg-slate-200/50 transition-colors">
                <div className="absolute top-3 left-3 z-10">
                  <Badge variant="outline" className={`font-medium ${getStatusColor(page.status)} bg-white/90 backdrop-blur-sm border-transparent shadow-sm`}>
                    {page.status}
                  </Badge>
                </div>
                
                {/* OVERLAY ACTIONS (Hover) */}
                <div className="absolute inset-0 bg-slate-900/5 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 z-20">
                  <Button size="sm" className="bg-[#13352c] hover:bg-[#0f2a23] text-white shadow-sm font-medium">
                    <Edit3 className="w-4 h-4 mr-1.5" />
                    Edit Design
                  </Button>
                </div>

                {/* THE FAKE THUMBNAIL */}
                <div className="w-full h-[110px] transform origin-bottom transition-transform group-hover:scale-[1.02]">
                  {getThumbnail(page.thumbnailType)}
                </div>
              </div>

              {/* CARD DETAILS */}
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-semibold text-slate-900 truncate" title={page.name}>
                    {page.name}
                  </h3>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-6 w-6 -mr-2 text-slate-400 hover:text-slate-600">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem>
                        <Edit3 className="w-4 h-4 mr-2" /> Edit design
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Settings2 className="w-4 h-4 mr-2" /> Page settings
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-red-600">
                        Delete page
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3 font-mono bg-slate-50 w-fit px-1.5 py-0.5 rounded border border-slate-100">
                  {page.route}
                </div>

                <div className="mt-auto">
                  {page.usage ? (
                    <div className="text-xs text-slate-500 flex items-center gap-1.5 mb-2.5 line-clamp-1" title={page.usage}>
                      <BarChart3 className="w-3.5 h-3.5 text-[#3ad6c5]" />
                      {page.usage}
                    </div>
                  ) : page.reviewInfo ? (
                    <div className="text-xs text-amber-600 flex items-center gap-1.5 mb-2.5 line-clamp-1 bg-amber-50 rounded px-1.5 py-0.5 w-fit border border-amber-100" title={page.reviewInfo}>
                      <MessageSquare className="w-3.5 h-3.5" />
                      {page.reviewInfo}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 flex items-center gap-1.5 mb-2.5">
                      <FileText className="w-3.5 h-3.5" />
                      No recent activity
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-2">
                      <Avatar className="w-6 h-6 border border-slate-200">
                        <AvatarFallback className="bg-slate-100 text-[10px] text-slate-600 font-medium">
                          {page.ownerInitials}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-slate-500 font-medium">
                        Updated {page.updatedAt}
                      </span>
                    </div>
                    <div className="text-slate-400" title={page.visibility === 'Public' ? 'Public page' : 'Internal only'}>
                      {page.visibility === 'Public' ? <Globe2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {filteredPages.length === 0 && search && (
            <div className="col-span-full py-12 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                <Search className="w-6 h-6 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-1">No pages found</h3>
              <p className="text-slate-500">We couldn't find any pages matching "{search}"</p>
              <Button 
                variant="link" 
                className="text-[#13352c] mt-2"
                onClick={() => setSearch('')}
              >
                Clear search
              </Button>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
