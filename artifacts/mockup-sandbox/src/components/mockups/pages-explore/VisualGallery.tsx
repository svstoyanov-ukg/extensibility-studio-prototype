import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Settings2,
  MoreVertical,
  Globe2,
  Lock,
  MessageSquare,
  BarChart3,
  FileText,
  Edit3,
  ArrowLeft,
  Trash2,
  Send,
  CheckCircle2,
  Undo2,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

// --- SEED DATA ---
type PageStatus = 'Published' | 'In review' | 'Draft';
type Visibility = 'Public' | 'Internal';
type ThumbnailType = 'form' | 'dashboard' | 'checklist' | 'document' | 'kanban';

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
  thumbnailType: ThumbnailType;
}

const INITIAL_PAGES: PageData[] = [
  { id: '1', name: 'PTO Request Form', route: '/pto/request', status: 'Published', visibility: 'Internal', ownerName: 'Anh Nguyen', ownerInitials: 'AN', updatedAt: '2h ago', usage: '1,284 opened • 318 submitted • 94% completed', thumbnailType: 'form' },
  { id: '2', name: 'Manager Approvals', route: '/pto/approvals', status: 'Published', visibility: 'Internal', ownerName: 'Anh Nguyen', ownerInitials: 'AN', updatedAt: 'Yesterday', usage: '642 opened • 287 actioned • 4h median decision', thumbnailType: 'kanban' },
  { id: '3', name: 'Team Balance Dashboard', route: '/pto/balances', status: 'In review', visibility: 'Internal', ownerName: 'Maya Patel', ownerInitials: 'MP', updatedAt: '3 days ago', reviewInfo: 'Reviewer: Anh Nguyen • 1 open comment', thumbnailType: 'dashboard' },
  { id: '4', name: 'Compliance Summary', route: '/pto/compliance', status: 'Draft', visibility: 'Internal', ownerName: 'Maya Patel', ownerInitials: 'MP', updatedAt: '5 days ago', thumbnailType: 'document' },
  { id: '5', name: 'Employee Onboarding', route: '/onboarding', status: 'Published', visibility: 'Public', ownerName: 'Jordan Carter', ownerInitials: 'JC', updatedAt: '1 week ago', usage: '2,910 opened • 81% completed', thumbnailType: 'checklist' },
  { id: '6', name: 'Policy Knowledge Base', route: '/policies', status: 'Draft', visibility: 'Public', ownerName: 'Jordan Carter', ownerInitials: 'JC', updatedAt: '2 weeks ago', thumbnailType: 'document' },
];

const CURRENT_USER = { name: 'Jordan Doe', initials: 'JD' };

const TEMPLATE_OPTIONS: { value: ThumbnailType; label: string; hint: string }[] = [
  { value: 'form', label: 'Form', hint: 'Collect a request with approval routing' },
  { value: 'dashboard', label: 'Dashboard', hint: 'Show metrics and data views' },
  { value: 'checklist', label: 'Checklist', hint: 'Step-by-step guided flow' },
  { value: 'document', label: 'Document', hint: 'Policies and static content' },
  { value: 'kanban', label: 'Board', hint: 'Track items across columns' },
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
        <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-emerald-500"></div></div>
        <div className="w-2/3 h-1.5 bg-slate-200 rounded-full"></div>
      </div>
      <div className="flex-1 bg-white rounded border border-slate-100 p-1.5 flex flex-col justify-between">
        <div className="w-4 h-4 rounded-full bg-blue-100 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-blue-500"></div></div>
        <div className="w-1/2 h-1.5 bg-slate-200 rounded-full"></div>
      </div>
      <div className="flex-1 bg-white rounded border border-slate-100 p-1.5 flex flex-col justify-between">
        <div className="w-4 h-4 rounded-full bg-amber-100 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-amber-500"></div></div>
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

const getThumbnail = (type: ThumbnailType) => {
  switch (type) {
    case 'form': return <ThumbnailForm />;
    case 'dashboard': return <ThumbnailDashboard />;
    case 'checklist': return <ThumbnailChecklist />;
    case 'document': return <ThumbnailDocument />;
    case 'kanban': return <ThumbnailKanban />;
    default: return <ThumbnailForm />;
  }
};

const normalizeRoute = (raw: string) => {
  const trimmed = raw.trim().toLowerCase().replace(/\s+/g, '-');
  if (!trimmed) return '';
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
};

const getStatusColor = (status: PageStatus) => {
  switch (status) {
    case 'Published': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'In review': return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Draft': return 'bg-slate-100 text-slate-800 border-slate-200';
    default: return 'bg-slate-100 text-slate-800 border-slate-200';
  }
};

// --- MAIN ---

export function VisualGallery() {
  const [pages, setPages] = useState<PageData[]>(INITIAL_PAGES);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const updatePage = (id: string, patch: Partial<PageData>) =>
    setPages(prev => prev.map(p => (p.id === id ? { ...p, ...patch, updatedAt: patch.updatedAt ?? 'Just now' } : p)));

  const deletePage = (id: string) => {
    setPages(prev => prev.filter(p => p.id !== id));
    if (selectedId === id) setSelectedId(null);
    setPendingDeleteId(null);
  };

  const createPage = (draft: { name: string; route: string; thumbnailType: ThumbnailType }) => {
    const id = `new-${Date.now()}`;
    const newPage: PageData = {
      id,
      name: draft.name.trim(),
      route: normalizeRoute(draft.route),
      status: 'Draft',
      visibility: 'Internal',
      ownerName: CURRENT_USER.name,
      ownerInitials: CURRENT_USER.initials,
      updatedAt: 'Just now',
      thumbnailType: draft.thumbnailType,
    };
    setPages(prev => [newPage, ...prev]);
    setCreateOpen(false);
    setFilter('All');
    setSearch('');
    setSelectedId(id);
  };

  const filteredPages = useMemo(
    () =>
      pages.filter(p => {
        const q = search.toLowerCase();
        const matchesSearch = p.name.toLowerCase().includes(q) || p.route.toLowerCase().includes(q);
        const matchesFilter = filter === 'All' ? true : p.status === filter;
        return matchesSearch && matchesFilter;
      }),
    [pages, search, filter]
  );

  const selectedPage = pages.find(p => p.id === selectedId) ?? null;
  const pendingDeletePage = pages.find(p => p.id === pendingDeleteId) ?? null;

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-900">
      {/* HEADER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="flex h-14 items-center px-4 md:px-6 justify-between max-w-[1600px] mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-[#13352c] text-white flex items-center justify-center font-bold text-sm tracking-tight shadow-sm">CB</div>
            <div className="flex items-baseline gap-2">
              <button onClick={() => setSelectedId(null)} className="font-semibold text-slate-800 tracking-tight hover:text-[#13352c] transition-colors">Extensibility Studio</button>
              <span className="text-slate-400 text-sm hidden sm:inline-block">/</span>
              <button onClick={() => setSelectedId(null)} className="text-slate-600 text-sm hidden sm:inline-block font-medium hover:text-[#13352c] transition-colors">Pages</button>
              {selectedPage && (
                <>
                  <span className="text-slate-400 text-sm hidden sm:inline-block">/</span>
                  <span className="text-slate-900 text-sm hidden sm:inline-block font-medium truncate max-w-[180px]">{selectedPage.name}</span>
                </>
              )}
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-medium text-xs">{CURRENT_USER.initials}</div>
        </div>
      </header>

      {selectedPage ? (
        <PageDetail
          page={selectedPage}
          onBack={() => setSelectedId(null)}
          onUpdate={updatePage}
          onDelete={() => setPendingDeleteId(selectedPage.id)}
        />
      ) : (
        <main className="max-w-[1600px] mx-auto p-4 md:p-8">
          {/* PAGE HEADER */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">Pages</h1>
              <p className="text-slate-500 max-w-xl text-base">Design the screens your employees will use. Combine forms, dashboards, and views to build your extension.</p>
            </div>
            <Button onClick={() => setCreateOpen(true)} className="bg-[#13352c] hover:bg-[#0f2a23] text-white shadow-sm transition-all">
              <Plus className="w-4 h-4 mr-2" /> New Page
            </Button>
          </div>

          {/* CONTROLS */}
          <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center gap-3 mb-8">
            <Tabs value={filter} className="w-full sm:w-auto" onValueChange={setFilter}>
              <TabsList className="bg-slate-100 p-1 h-10 w-full sm:w-auto grid grid-cols-4 sm:flex">
                <TabsTrigger value="All" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm">All</TabsTrigger>
                <TabsTrigger value="Published" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm">Published</TabsTrigger>
                <TabsTrigger value="In review" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm">In Review</TabsTrigger>
                <TabsTrigger value="Draft" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm">Drafts</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative w-full sm:max-w-xs sm:ml-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input placeholder="Find a page..." className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-[#3ad6c5] h-10 w-full transition-all" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>

          {/* GALLERY GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
            {filter === 'All' && !search && (
              <button onClick={() => setCreateOpen(true)} className="group relative flex flex-col h-[280px] rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-[#3ad6c5]/50 transition-all text-left items-center justify-center p-6 text-slate-500 hover:text-[#13352c]">
                <div className="w-12 h-12 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform group-hover:border-[#3ad6c5] group-hover:text-[#3ad6c5]"><Plus className="w-6 h-6" /></div>
                <h3 className="font-semibold text-lg mb-1">Create new page</h3>
                <p className="text-sm text-center opacity-80">Start from a template or build from scratch</p>
              </button>
            )}

            {filteredPages.map(page => (
              <div key={page.id} onClick={() => setSelectedId(page.id)} className="group relative flex flex-col h-[280px] bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden cursor-pointer focus-within:ring-2 focus-within:ring-[#3ad6c5] focus-within:border-transparent">
                <div className="h-[140px] bg-slate-100 relative overflow-hidden flex items-end justify-center px-6 pt-6 group-hover:bg-slate-200/50 transition-colors">
                  <div className="absolute top-3 left-3 z-10">
                    <Badge variant="outline" className={`font-medium ${getStatusColor(page.status)} bg-white/90 backdrop-blur-sm border-transparent shadow-sm`}>{page.status}</Badge>
                  </div>
                  <div className="absolute inset-0 bg-slate-900/5 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 z-20">
                    <Button size="sm" onClick={(e) => { e.stopPropagation(); setSelectedId(page.id); }} className="bg-[#13352c] hover:bg-[#0f2a23] text-white shadow-sm font-medium">
                      <Edit3 className="w-4 h-4 mr-1.5" /> Open
                    </Button>
                  </div>
                  <div className="w-full h-[110px] transform origin-bottom transition-transform group-hover:scale-[1.02]">{getThumbnail(page.thumbnailType)}</div>
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-slate-900 truncate" title={page.name}>{page.name}</h3>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={(e) => e.stopPropagation()} className="h-6 w-6 -mr-2 text-slate-400 hover:text-slate-600"><MoreVertical className="w-4 h-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenuItem onClick={() => setSelectedId(page.id)}><Edit3 className="w-4 h-4 mr-2" /> Open & edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => updatePage(page.id, { visibility: page.visibility === 'Public' ? 'Internal' : 'Public' })}>
                          {page.visibility === 'Public' ? <Lock className="w-4 h-4 mr-2" /> : <Globe2 className="w-4 h-4 mr-2" />}
                          Make {page.visibility === 'Public' ? 'Internal' : 'Public'}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600 focus:text-red-600" onClick={() => setPendingDeleteId(page.id)}><Trash2 className="w-4 h-4 mr-2" /> Delete page</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3 font-mono bg-slate-50 w-fit px-1.5 py-0.5 rounded border border-slate-100">{page.route}</div>

                  <div className="mt-auto">
                    {page.usage ? (
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 mb-2.5 line-clamp-1" title={page.usage}><BarChart3 className="w-3.5 h-3.5 text-[#3ad6c5]" />{page.usage}</div>
                    ) : page.reviewInfo ? (
                      <div className="text-xs text-amber-600 flex items-center gap-1.5 mb-2.5 line-clamp-1 bg-amber-50 rounded px-1.5 py-0.5 w-fit border border-amber-100" title={page.reviewInfo}><MessageSquare className="w-3.5 h-3.5" />{page.reviewInfo}</div>
                    ) : (
                      <div className="text-xs text-slate-400 flex items-center gap-1.5 mb-2.5"><FileText className="w-3.5 h-3.5" />No recent activity</div>
                    )}
                    <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                      <div className="flex items-center gap-2">
                        <Avatar className="w-6 h-6 border border-slate-200"><AvatarFallback className="bg-slate-100 text-[10px] text-slate-600 font-medium">{page.ownerInitials}</AvatarFallback></Avatar>
                        <span className="text-xs text-slate-500 font-medium">Updated {page.updatedAt}</span>
                      </div>
                      <div className="text-slate-400" title={page.visibility === 'Public' ? 'Public page' : 'Internal only'}>{page.visibility === 'Public' ? <Globe2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {filteredPages.length === 0 && (
              <div className="col-span-full py-12 text-center flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3"><Search className="w-6 h-6 text-slate-400" /></div>
                <h3 className="text-lg font-medium text-slate-900 mb-1">No pages found</h3>
                <p className="text-slate-500">{search ? <>We couldn't find any pages matching "{search}"</> : <>No {filter.toLowerCase()} pages yet.</>}</p>
                {search ? (
                  <Button variant="link" className="text-[#13352c] mt-2" onClick={() => setSearch('')}>Clear search</Button>
                ) : (
                  <Button variant="link" className="text-[#13352c] mt-2" onClick={() => setFilter('All')}>Show all pages</Button>
                )}
              </div>
            )}
          </div>
        </main>
      )}

      <CreatePageDialog open={createOpen} onOpenChange={setCreateOpen} existingRoutes={pages.map(p => p.route)} onCreate={createPage} />

      <AlertDialog open={!!pendingDeleteId} onOpenChange={(o) => !o && setPendingDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{pendingDeletePage?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>This removes the page from your extension. People who use {pendingDeletePage?.route} will no longer be able to reach it. This can't be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep page</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={() => pendingDeleteId && deletePage(pendingDeleteId)}>Delete page</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// --- DETAIL VIEW ---

function PageDetail({ page, onBack, onUpdate, onDelete }: {
  page: PageData;
  onBack: () => void;
  onUpdate: (id: string, patch: Partial<PageData>) => void;
  onDelete: () => void;
}) {
  const [editorOpen, setEditorOpen] = useState(false);
  return (
    <main className="max-w-[960px] mx-auto p-4 md:p-8">
      <Button variant="ghost" onClick={onBack} className="mb-4 -ml-2 text-slate-600 hover:text-slate-900"><ArrowLeft className="w-4 h-4 mr-2" /> All pages</Button>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
        <div className="flex items-start gap-4">
          <div className="w-28 h-20 rounded-lg overflow-hidden border border-slate-200 shrink-0 shadow-sm">{getThumbnail(page.thumbnailType)}</div>
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{page.name}</h1>
              <Badge variant="outline" className={`font-medium ${getStatusColor(page.status)}`}>{page.status}</Badge>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-slate-500 font-mono bg-slate-50 w-fit px-2 py-0.5 rounded border border-slate-100">{page.route}</div>
          </div>
        </div>
        <Button variant="outline" className="border-slate-200" onClick={() => setEditorOpen(true)}><Edit3 className="w-4 h-4 mr-2" /> Edit design</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* MAIN COLUMN */}
        <div className="md:col-span-2 space-y-5">
          {/* Lifecycle actions */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h2 className="font-semibold text-slate-900 mb-1">Lifecycle</h2>
            <p className="text-sm text-slate-500 mb-4">{
              page.status === 'Draft' ? "Only you can see this page. Send it for review when it's ready." :
              page.status === 'In review' ? 'A reviewer is checking this before it goes live.' :
              'This page is live for the people who use it.'
            }</p>

            <div className="flex flex-wrap gap-2">
              {page.status === 'Draft' && (
                <Button className="bg-[#13352c] hover:bg-[#0f2a23] text-white" onClick={() => onUpdate(page.id, { status: 'In review', reviewInfo: `Reviewer: ${CURRENT_USER.name} • awaiting review`, usage: undefined })}>
                  <Send className="w-4 h-4 mr-2" /> Send for review
                </Button>
              )}
              {page.status === 'In review' && (
                <>
                  <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => onUpdate(page.id, { status: 'Published', reviewInfo: undefined, usage: 'Just published • no data yet' })}>
                    <CheckCircle2 className="w-4 h-4 mr-2" /> Approve & publish
                  </Button>
                  <Button variant="outline" className="border-slate-200" onClick={() => onUpdate(page.id, { status: 'Draft', reviewInfo: undefined })}>
                    <Undo2 className="w-4 h-4 mr-2" /> Send back to draft
                  </Button>
                </>
              )}
              {page.status === 'Published' && (
                <Button variant="outline" className="border-slate-200" onClick={() => onUpdate(page.id, { status: 'Draft', usage: undefined })}>
                  <Undo2 className="w-4 h-4 mr-2" /> Unpublish to draft
                </Button>
              )}
            </div>
          </div>

          {/* Activity */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h2 className="font-semibold text-slate-900 mb-3">Activity</h2>
            {page.usage ? (
              <div className="flex items-center gap-2 text-sm text-slate-600"><BarChart3 className="w-4 h-4 text-[#3ad6c5]" /> {page.usage}</div>
            ) : page.reviewInfo ? (
              <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 w-fit"><MessageSquare className="w-4 h-4" /> {page.reviewInfo}</div>
            ) : (
              <div className="flex items-center gap-2 text-sm text-slate-400"><FileText className="w-4 h-4" /> No activity yet — this page isn't live.</div>
            )}
          </div>
        </div>

        {/* SIDEBAR */}
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h2 className="font-semibold text-slate-900 mb-4">Settings</h2>
            <div className="flex items-center justify-between mb-1">
              <div>
                <div className="text-sm font-medium text-slate-800 flex items-center gap-1.5">{page.visibility === 'Public' ? <Globe2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />} {page.visibility}</div>
                <div className="text-xs text-slate-500">{page.visibility === 'Public' ? 'Anyone with the link can view' : 'Only people in your company'}</div>
              </div>
              <Switch checked={page.visibility === 'Public'} onCheckedChange={(c) => onUpdate(page.id, { visibility: c ? 'Public' : 'Internal' })} />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h2 className="font-semibold text-slate-900 mb-3">Owner</h2>
            <div className="flex items-center gap-2.5">
              <Avatar className="w-8 h-8 border border-slate-200"><AvatarFallback className="bg-slate-100 text-xs text-slate-600 font-medium">{page.ownerInitials}</AvatarFallback></Avatar>
              <div>
                <div className="text-sm font-medium text-slate-800">{page.ownerName}</div>
                <div className="text-xs text-slate-500">Updated {page.updatedAt}</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-red-100 shadow-sm p-5">
            <h2 className="font-semibold text-red-700 mb-1">Danger zone</h2>
            <p className="text-xs text-slate-500 mb-3">Deleting removes this page for everyone.</p>
            <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 w-full" onClick={onDelete}><Trash2 className="w-4 h-4 mr-2" /> Delete page</Button>
          </div>
        </div>
      </div>

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle>Edit "{page.name}"</DialogTitle>
            <DialogDescription>The visual layout editor opens here. In this prototype it's a placeholder for the canvas where you'd arrange fields, sections, and data.</DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="w-full h-44 rounded-md overflow-hidden border border-slate-200 bg-white">{getThumbnail(page.thumbnailType)}</div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditorOpen(false)}>Close</Button>
            <Button className="bg-[#13352c] hover:bg-[#0f2a23] text-white" onClick={() => setEditorOpen(false)}><CheckCircle2 className="w-4 h-4 mr-2" /> Done editing</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

// --- CREATE DIALOG ---

function CreatePageDialog({ open, onOpenChange, existingRoutes, onCreate }: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  existingRoutes: string[];
  onCreate: (draft: { name: string; route: string; thumbnailType: ThumbnailType }) => void;
}) {
  const [name, setName] = useState('');
  const [route, setRoute] = useState('');
  const [routeEdited, setRouteEdited] = useState(false);
  const [template, setTemplate] = useState<ThumbnailType>('form');

  // Reset fields whenever the dialog opens.
  React.useEffect(() => {
    if (open) {
      setName('');
      setRoute('');
      setRouteEdited(false);
      setTemplate('form');
    }
  }, [open]);

  const autoRoute = name.trim() ? `/${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}` : '';
  const effectiveRoute = routeEdited ? route : autoRoute;
  const normalizedRoute = normalizeRoute(effectiveRoute);
  const duplicate = normalizedRoute !== '' && existingRoutes.includes(normalizedRoute);
  const canCreate = name.trim().length > 0 && normalizedRoute.length > 1 && !duplicate;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Create a new page</DialogTitle>
          <DialogDescription>Give it a name and pick a starting point. It begins as a private draft.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="space-y-1.5">
            <Label htmlFor="vg-name">Page name</Label>
            <Input id="vg-name" autoFocus placeholder="e.g. Expense Report" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="vg-route">Address</Label>
            <Input id="vg-route" placeholder="/expense-report" value={effectiveRoute} onChange={(e) => { setRouteEdited(true); setRoute(e.target.value); }} className={`font-mono ${duplicate ? 'border-red-300 focus-visible:ring-red-400' : ''}`} />
            {duplicate && <p className="text-xs text-red-600">A page already uses this address.</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Start from</Label>
            <Select value={template} onValueChange={(v) => setTemplate(v as ThumbnailType)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {TEMPLATE_OPTIONS.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <span className="font-medium">{opt.label}</span>
                    <span className="text-slate-400"> — {opt.hint}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-center gap-3">
            <div className="w-20 h-14 rounded overflow-hidden border border-slate-200 bg-white shrink-0">{getThumbnail(template)}</div>
            <div className="text-xs text-slate-500"><Eye className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />Preview of the {TEMPLATE_OPTIONS.find(t => t.value === template)?.label.toLowerCase()} starting layout.</div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button className="bg-[#13352c] hover:bg-[#0f2a23] text-white" disabled={!canCreate} onClick={() => onCreate({ name, route: effectiveRoute, thumbnailType: template })}>
            <Plus className="w-4 h-4 mr-2" /> Create page
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
