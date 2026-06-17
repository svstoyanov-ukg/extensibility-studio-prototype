import { useRef, useEffect, useState, useMemo } from "react";
import { useBuilder } from "./BuilderContext";
import { MOCK_DATA, FONT_OPTIONS, LabelConfig, plainName } from "./mockData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Send,
  Sparkles,
  Pencil,
  Eye,
  Code2,
  RotateCcw,
  MonitorSmartphone,
  Paperclip,
  Maximize2,
  User,
  Users,
  Shield,
  Check,
  Clock,
  Plus,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SubmitFlowExplainer } from "./SubmitFlowExplainer";
import { StageRegistry } from "./StageRegistry";
import { ConflictBanner } from "./ConflictBanner";
import { DEFAULT_SUBMIT_FLOW } from "./pagesData";

type PreviewRole = "employee" | "manager" | "admin";

const PREVIEW_ROLES: { id: PreviewRole; label: string; icon: typeof User }[] = [
  { id: "employee", label: "Employee", icon: User },
  { id: "manager", label: "Manager", icon: Users },
  { id: "admin", label: "Admin", icon: Shield },
];

type LabelKey = "ptoBalance" | "ptoType" | "submitButton";

export function Stage2Build() {
  return (
    <div className="h-full flex min-h-0 bg-slate-50">
      <ConversationPanel />
      <PreviewPanel />
      <LibraryDialog />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Add/manage blocks while composing                                  */
/* ------------------------------------------------------------------ */

function LibraryDialog() {
  const { libraryOpen, closeLibrary, selectedAssetIds } = useBuilder();
  return (
    <Dialog open={libraryOpen} onOpenChange={(v) => !v && closeLibrary()}>
      <DialogContent className="max-w-5xl w-[92vw] h-[88vh] p-0 overflow-hidden flex flex-col gap-0">
        <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-slate-200 bg-white shrink-0">
          <div>
            <span className="text-sm font-semibold text-slate-900">
              Add building blocks
            </span>
            <p className="text-xs text-slate-500">
              {selectedAssetIds.length} in this page · changes apply live
            </p>
          </div>
          <Button onClick={closeLibrary} className="bg-[#005151] hover:bg-[#003d3d]">
            Done
          </Button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto p-5 bg-slate-50/40">
          <ConflictBanner />
          <div className="mt-4">
            <StageRegistry showContinue={false} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Left: conversation (≈30%)                                          */
/* ------------------------------------------------------------------ */

function ConversationPanel() {
  const { messages, sendMessage, selectedAssets, openDetail, toggleAsset, openLibrary } =
    useBuilder();
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const submit = () => {
    if (!draft.trim()) return;
    sendMessage(draft);
    setDraft("");
  };

  return (
    <div className="w-[32%] min-w-[340px] max-w-[460px] flex flex-col border-r border-slate-200 bg-white min-h-0">
      <div className="px-5 py-4 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-[#005151] flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-[#E5FF1E]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 leading-tight">Build conversation</h2>
            <p className="text-xs text-slate-500 leading-tight">Describe changes — refine visually on the right</p>
          </div>
        </div>
      </div>

      {/* Context chips: what the assistant can "see" while it builds.
          Always shown so blocks can be added/removed at any point. */}
      <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/60 shrink-0">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <p className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
            <Paperclip className="w-3 h-3" /> Building blocks in this page
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={openLibrary}
            className="h-7 px-2 text-[11px] border-[#005151]/30 text-[#005151] hover:bg-[#005151]/5"
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Add blocks
          </Button>
        </div>
        {selectedAssets.length === 0 ? (
          <p className="text-[11px] text-slate-400">
            None yet — add blocks to give the assistant more to work with.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {selectedAssets.map((asset) => (
              <span
                key={asset.id}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white pl-2 pr-1 py-0.5 text-[11px] font-medium text-slate-600"
              >
                <button
                  onClick={() => openDetail(asset.id)}
                  className="inline-flex items-center gap-1 hover:text-[#005151] transition-colors"
                >
                  <span className="text-[#005151]">@</span>
                  {plainName(asset)}
                </button>
                <button
                  onClick={() => toggleAsset(asset.id)}
                  aria-label={`Remove ${plainName(asset)}`}
                  className="text-slate-300 hover:text-red-600 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0">
        {messages.map((m) => (
          <MessageBubble key={m.id} role={m.role} content={m.content} />
        ))}
      </div>

      <div className="border-t border-slate-100 p-3 shrink-0">
        <div className="relative">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="Ask for a change — e.g. 'make the submit button turquoise'…"
            className="min-h-[64px] max-h-40 resize-none pr-12 text-sm focus-visible:ring-[#3AD7C5]"
          />
          <Button
            size="icon"
            onClick={submit}
            disabled={!draft.trim()}
            className="absolute bottom-2 right-2 h-8 w-8 bg-[#005151] hover:bg-[#003d3d] disabled:opacity-40"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-[11px] text-slate-400 mt-1.5 px-1">
          Prototype assistant · responses are simulated
        </p>
      </div>
    </div>
  );
}

function MessageBubble({ role, content }: { role: "user" | "assistant"; content: string }) {
  const isUser = role === "user";
  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-wrap leading-relaxed shadow-sm",
          isUser
            ? "bg-[#005151] text-white rounded-br-md"
            : "bg-slate-100 text-slate-800 rounded-bl-md border border-slate-200"
        )}
      >
        {content}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Right: preview + assets (≈70%)                                     */
/* ------------------------------------------------------------------ */

function PreviewPanel() {
  const [tab, setTab] = useState("preview");
  const [role, setRole] = useState<PreviewRole>("employee");
  const [fullscreen, setFullscreen] = useState(false);

  return (
    <div className="flex-1 flex flex-col min-h-0 min-w-0">
      <Tabs value={tab} onValueChange={setTab} className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-slate-200 bg-white shrink-0">
          <TabsList className="bg-slate-100 h-9">
            <TabsTrigger value="preview" className="text-sm data-[state=active]:bg-white">
              <Eye className="w-4 h-4 mr-1.5" /> Preview
            </TabsTrigger>
            <TabsTrigger value="assets" className="text-sm data-[state=active]:bg-white">
              <Code2 className="w-4 h-4 mr-1.5" /> Building blocks
            </TabsTrigger>
          </TabsList>

          {tab === "preview" && (
            <div className="flex items-center gap-3">
              <RoleSwitcher role={role} onChange={setRole} />
              <button
                onClick={() => setFullscreen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#005151] transition-colors"
              >
                <Maximize2 className="w-4 h-4" /> Fullscreen
              </button>
            </div>
          )}
        </div>

        <TabsContent value="preview" className="flex-1 min-h-0 m-0 overflow-y-auto">
          <PreviewCanvas role={role} />
        </TabsContent>
        <TabsContent value="assets" className="flex-1 min-h-0 m-0 overflow-hidden">
          <AssetsViewer />
        </TabsContent>
      </Tabs>

      {/* Fullscreen preview */}
      <Dialog open={fullscreen} onOpenChange={setFullscreen}>
        <DialogContent className="max-w-5xl w-[92vw] h-[88vh] p-0 overflow-hidden flex flex-col gap-0">
          <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-slate-200 bg-white shrink-0">
            <span className="text-sm font-semibold text-slate-900">Live preview</span>
            <RoleSwitcher role={role} onChange={setRole} />
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto">
            <PreviewCanvas role={role} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RoleSwitcher({
  role,
  onChange,
}: {
  role: PreviewRole;
  onChange: (r: PreviewRole) => void;
}) {
  return (
    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
      {PREVIEW_ROLES.map((r) => {
        const active = r.id === role;
        const Icon = r.icon;
        return (
          <button
            key={r.id}
            onClick={() => onChange(r.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              active
                ? "bg-white text-[#005151] shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {r.label}
          </button>
        );
      })}
    </div>
  );
}

function PreviewCanvas({ role }: { role: PreviewRole }) {
  const roleMeta = PREVIEW_ROLES.find((r) => r.id === role)!;
  return (
    <div className="min-h-full bg-slate-100 p-8 flex flex-col items-center">
      <div className="mb-4 flex items-center gap-2 text-xs font-medium text-slate-500">
        <MonitorSmartphone className="w-4 h-4" />
        {roleMeta.label} view
        {role === "employee" && " · click any label to edit"}
      </div>
      {role === "employee" && <EmployeePreview />}
      {role === "employee" && (
        <div className="w-full max-w-md mt-4">
          <SubmitFlowExplainer flow={DEFAULT_SUBMIT_FLOW} defaultOpen={false} />
        </div>
      )}
      {role === "manager" && <ManagerPreview />}
      {role === "admin" && <AdminPreview />}
    </div>
  );
}

function EmployeePreview() {
  const { colors } = useBuilder();

  return (
    <div
      className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden"
      style={{ padding: "28px" }}
    >
      {/* App header bar */}
      <div className="flex items-center justify-between mb-5">
        <EditableLabel labelKey="ptoBalance" as="h3" className="font-bold" />
        <span
          className="text-[11px] font-semibold px-2 py-1 rounded-full"
          style={{ backgroundColor: "#E5FF1E", color: "#0F2E2E" }}
        >
          UKG
        </span>
      </div>

      {/* Balance summary */}
      <div className="rounded-xl p-4 mb-6 border flex items-center justify-between" style={{ borderColor: "#E2E8F0", backgroundColor: "#F8FAFC" }}>
        <div>
          <div className="text-xs text-slate-500">Remaining</div>
          <div className="text-3xl font-bold" style={{ color: colors.success }}>
            12 <span className="text-sm font-normal text-slate-400">days</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-500">Total</div>
          <div className="text-xl font-medium text-slate-700">
            20 <span className="text-xs font-normal text-slate-400">days</span>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <EditableLabel labelKey="ptoType" as="div" className="font-medium" />
          <Select defaultValue="vacation">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="vacation">Vacation</SelectItem>
              <SelectItem value="sick">Sick Leave</SelectItem>
              <SelectItem value="personal">Personal</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">Dates</Label>
          <Input type="text" placeholder="Select dates…" />
        </div>

        <div className="pt-2">
          <EditableLabel labelKey="submitButton" asButton />
        </div>
      </div>
    </div>
  );
}

const PENDING_REQUESTS = [
  { name: "Maria Alvarez", type: "Vacation", dates: "Jun 22 – Jun 26", days: 5 },
  { name: "James Chen", type: "Sick Leave", dates: "Jun 18", days: 1 },
  { name: "Priya Nair", type: "Personal", dates: "Jun 30 – Jul 1", days: 2 },
];

function ManagerPreview() {
  return (
    <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div>
          <h3 className="font-bold text-slate-900">Requests to approve</h3>
          <p className="text-xs text-slate-500">Routed to you as the manager</p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-1 rounded-full">
          <Clock className="w-3.5 h-3.5" /> {PENDING_REQUESTS.length} pending
        </span>
      </div>
      <div className="divide-y divide-slate-100">
        {PENDING_REQUESTS.map((r) => (
          <div key={r.name} className="flex items-center justify-between gap-3 px-5 py-3">
            <div className="min-w-0">
              <div className="text-sm font-medium text-slate-900">{r.name}</div>
              <div className="text-xs text-slate-500">
                {r.type} · {r.dates} · {r.days} {r.days === 1 ? "day" : "days"}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button size="sm" variant="outline" className="h-8 border-slate-200 text-slate-600">
                Deny
              </Button>
              <Button size="sm" className="h-8 bg-[#005151] hover:bg-[#003d3d]">
                <Check className="w-4 h-4 mr-1" /> Approve
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const ADMIN_ROWS = [
  { name: "Maria Alvarez", type: "Vacation", status: "Pending", policy: "Within policy" },
  { name: "James Chen", type: "Sick Leave", status: "Approved", policy: "Within policy" },
  { name: "Priya Nair", type: "Personal", status: "Pending", policy: "Over balance" },
  { name: "Tom Becker", type: "Vacation", status: "Approved", policy: "Within policy" },
];

function AdminPreview() {
  return (
    <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <h3 className="font-bold text-slate-900">All time-off requests</h3>
        <p className="text-xs text-slate-500">Org-wide view with policy compliance</p>
      </div>
      <div className="grid grid-cols-3 gap-3 px-5 py-4 border-b border-slate-100 bg-slate-50/60">
        <Stat label="Total requests" value="128" />
        <Stat label="Awaiting approval" value="14" />
        <Stat label="Policy exceptions" value="3" tone="warn" />
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[11px] uppercase tracking-wider text-slate-400">
            <th className="text-left font-semibold px-5 py-2">Employee</th>
            <th className="text-left font-semibold px-2 py-2">Type</th>
            <th className="text-left font-semibold px-2 py-2">Status</th>
            <th className="text-left font-semibold px-2 py-2">Policy</th>
          </tr>
        </thead>
        <tbody>
          {ADMIN_ROWS.map((row) => (
            <tr key={row.name} className="border-t border-slate-100">
              <td className="px-5 py-2.5 font-medium text-slate-800">{row.name}</td>
              <td className="px-2 py-2.5 text-slate-600">{row.type}</td>
              <td className="px-2 py-2.5">
                <span
                  className={cn(
                    "text-[11px] font-medium px-2 py-0.5 rounded-full",
                    row.status === "Approved"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  )}
                >
                  {row.status}
                </span>
              </td>
              <td className="px-2 py-2.5">
                <span
                  className={cn(
                    "text-[11px] font-medium",
                    row.policy === "Within policy" ? "text-slate-500" : "text-amber-600"
                  )}
                >
                  {row.policy}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "warn" }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2">
      <div className="text-[11px] text-slate-500">{label}</div>
      <div className={cn("text-xl font-bold", tone === "warn" ? "text-amber-600" : "text-slate-900")}>
        {value}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Editable label with floating editor                                */
/* ------------------------------------------------------------------ */

function EditableLabel({
  labelKey,
  as = "span",
  asButton = false,
  className,
}: {
  labelKey: LabelKey;
  as?: "span" | "div" | "h3";
  asButton?: boolean;
  className?: string;
}) {
  const { labels, updateLabel } = useBuilder();
  const cfg = labels[labelKey];
  const defaultCfg = MOCK_DATA.refine.defaultLabels[labelKey] as LabelConfig;
  const [open, setOpen] = useState(false);

  const Tag = as as any;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {asButton ? (
          <button
            className="group relative w-full rounded-md py-2.5 px-4 font-medium text-white transition-all hover:brightness-110 outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-[#3AD7C5]"
            style={{ backgroundColor: cfg.color, fontFamily: cfg.font, fontSize: cfg.size }}
          >
            {cfg.text}
            <EditHint />
          </button>
        ) : (
          <Tag
            role="button"
            tabIndex={0}
            onKeyDown={(e: React.KeyboardEvent) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setOpen(true);
              }
            }}
            className={cn(
              "group relative inline-flex items-center gap-1 cursor-pointer rounded-md -mx-1 px-1 transition-colors hover:bg-[#3AD7C5]/15 outline-none focus-visible:ring-2 focus-visible:ring-[#3AD7C5]",
              className
            )}
            style={{ color: cfg.color, fontFamily: cfg.font, fontSize: cfg.size }}
          >
            {cfg.text}
            <EditHint />
          </Tag>
        )}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Edit label</span>
          <button
            onClick={() => updateLabel(labelKey, defaultCfg)}
            className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-[#005151] transition-colors"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-slate-600">Text</Label>
          <Input
            value={cfg.text}
            onChange={(e) => updateLabel(labelKey, { text: e.target.value })}
            className="h-8 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-slate-600">Font</Label>
          <Select value={cfg.font} onValueChange={(v) => updateLabel(labelKey, { font: v })}>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FONT_OPTIONS.map((f) => (
                <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-slate-600">Size</Label>
            <span className="text-xs font-mono text-slate-500">{cfg.size}px</span>
          </div>
          <Slider
            value={[cfg.size]}
            min={10}
            max={40}
            step={1}
            onValueChange={([v]) => updateLabel(labelKey, { size: v })}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-slate-600">{asButton ? "Background color" : "Text color"}</Label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={cfg.color}
              onChange={(e) => updateLabel(labelKey, { color: e.target.value })}
              className="w-8 h-8 rounded cursor-pointer border-0 p-0 bg-transparent"
            />
            <Input
              value={cfg.color}
              onChange={(e) => updateLabel(labelKey, { color: e.target.value })}
              className="h-8 font-mono text-xs uppercase"
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function EditHint() {
  return (
    <span className="absolute -top-2 -right-2 hidden group-hover:flex items-center justify-center w-5 h-5 rounded-full bg-[#005151] text-white shadow ring-2 ring-white">
      <Pencil className="w-3 h-3" />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Assets tab: generated source                                       */
/* ------------------------------------------------------------------ */

function AssetsViewer() {
  const { colors, labels } = useBuilder();

  const files = useMemo(() => buildAssets(colors, labels), [colors, labels]);

  return (
    <div className="h-full bg-[#0d1117] flex flex-col min-h-0">
      <Tabs defaultValue="html" className="flex-1 flex flex-col min-h-0">
        <TabsList className="bg-black/40 border-b border-white/10 rounded-none w-full justify-start p-0 h-11 shrink-0">
          {files.map((f) => (
            <TabsTrigger
              key={f.name}
              value={f.id}
              className="rounded-none border-b-2 border-transparent px-4 data-[state=active]:border-[#3AD7C5] data-[state=active]:bg-transparent data-[state=active]:text-white text-slate-400 font-mono text-xs"
            >
              {f.name}
            </TabsTrigger>
          ))}
        </TabsList>
        {files.map((f) => (
          <TabsContent key={f.name} value={f.id} className="flex-1 min-h-0 m-0 overflow-auto">
            <pre className="p-5 font-mono text-[13px] leading-relaxed text-slate-300">
              <code>{f.code}</code>
            </pre>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function buildAssets(
  colors: { primary: string; success: string; warning: string; error: string },
  labels: Record<LabelKey, LabelConfig>
) {
  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Global PTO Request</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main class="pto-app" data-role="employee">
      <header class="pto-app__bar">
        <h1>${labels.ptoBalance.text}</h1>
        <span class="pto-app__badge">UKG</span>
      </header>

      <section class="pto-balance">
        <div><small>Remaining</small><strong class="accent">12 days</strong></div>
        <div><small>Total</small><strong>20 days</strong></div>
      </section>

      <form id="pto-form">
        <label>${labels.ptoType.text}</label>
        <select name="leaveType">
          <option value="vacation">Vacation</option>
          <option value="sick">Sick Leave</option>
          <option value="personal">Personal</option>
        </select>

        <label>Dates</label>
        <input type="text" name="dates" placeholder="Select dates…" />

        <button type="submit" class="btn-primary">${labels.submitButton.text}</button>
      </form>
    </main>
    <script src="app.js"></script>
  </body>
</html>`;

  const css = `:root {
  --color-primary: ${colors.primary};
  --color-accent: ${colors.success};
  --color-highlight: ${colors.warning};
  --font-base: ${labels.ptoType.font};
}

.pto-app {
  max-width: 28rem;
  margin: 0 auto;
  padding: 1.75rem;
  font-family: var(--font-base);
  background: #fff;
  border-radius: 1rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
}

.pto-app__bar { display: flex; align-items: center; justify-content: space-between; }
.pto-app__bar h1 {
  color: ${labels.ptoBalance.color};
  font-family: ${labels.ptoBalance.font};
  font-size: ${labels.ptoBalance.size}px;
  font-weight: 700;
}
.pto-app__badge { background: var(--color-highlight); color: #0f2e2e; border-radius: 999px; padding: 2px 8px; font-size: 11px; font-weight: 600; }

.pto-balance { display: flex; justify-content: space-between; padding: 1rem; margin: 1.25rem 0; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.75rem; }
.pto-balance .accent { color: var(--color-accent); font-size: 1.875rem; }

form label {
  display: block;
  margin: 0.75rem 0 0.25rem;
  color: ${labels.ptoType.color};
  font-family: ${labels.ptoType.font};
  font-size: ${labels.ptoType.size}px;
  font-weight: 500;
}

.btn-primary {
  width: 100%;
  margin-top: 1rem;
  padding: 0.7rem 1rem;
  border: none;
  border-radius: 0.5rem;
  background: ${labels.submitButton.color};
  color: #fff;
  font-family: ${labels.submitButton.font};
  font-size: ${labels.submitButton.size}px;
  font-weight: 600;
  cursor: pointer;
}`;

  const js = `// Global PTO Request — generated client logic
import { getPTOBalance, validatePTORequest, notifyManager } from "@ukg/extensibility-sdk";

async function initPTOApp() {
  const balance = await getPTOBalance(currentUser.id);
  renderBalance(balance);

  document.getElementById("pto-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const request = {
      leaveType: form.get("leaveType"),
      dates: form.get("dates"),
    };

    const result = validatePTORequest(request, balance);
    if (!result.ok) return showError(result.message);

    await notifyManager(request);
    showSuccess("${labels.submitButton.text} submitted for approval.");
  });
}

document.addEventListener("DOMContentLoaded", initPTOApp);`;

  return [
    { id: "html", name: "index.html", code: html },
    { id: "css", name: "styles.css", code: css },
    { id: "js", name: "app.js", code: js },
    { id: "manifest", name: "manifest.json", code: MOCK_DATA.test.generatedCode.manifest },
  ];
}
