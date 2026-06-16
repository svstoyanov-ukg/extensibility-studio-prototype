import { useRef, useEffect, useState, useMemo } from "react";
import { useBuilder } from "../BuilderContext";
import {
  MOCK_DATA,
  FONT_OPTIONS,
  LabelConfig,
  REGISTRY_ASSETS,
  PROMPT_COMMANDS,
  RegistryAsset,
  PromptCommand,
} from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Send,
  Sparkles,
  Pencil,
  Eye,
  Code2,
  ArrowRight,
  RotateCcw,
  MonitorSmartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";

type LabelKey = "ptoBalance" | "ptoType" | "submitButton";

export function Stage2Build() {
  return (
    <div className="h-full flex min-h-0 bg-slate-50">
      <ConversationPanel />
      <PreviewPanel />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Left: conversation (≈30%)                                          */
/* ------------------------------------------------------------------ */

function ConversationPanel() {
  const { messages, sendMessage } = useBuilder();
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
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-[#E5FF1E]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 leading-tight">Build conversation</h2>
            <p className="text-xs text-slate-500 leading-tight">Describe changes — refine visually on the right</p>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0">
        {messages.map((m) => (
          <MessageBubble key={m.id} role={m.role} content={m.content} />
        ))}
      </div>

      <div className="border-t border-slate-100 p-3 shrink-0">
        <ChatComposer value={draft} onChange={setDraft} onSubmit={submit} />
        <p className="text-[11px] text-slate-400 mt-1.5 px-1">
          Type <span className="font-semibold text-slate-500">/</span> for commands ·{" "}
          <span className="font-semibold text-slate-500">@</span> to reference an artifact ·
          responses are simulated
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chat composer with / commands and @ mentions                       */
/* ------------------------------------------------------------------ */

type Trigger = { type: "@" | "/"; query: string; start: number };

function detectTrigger(text: string, caret: number): Trigger | null {
  const before = text.slice(0, caret);
  const match = before.match(/(?:^|\s)([@/])([^\s@/]*)$/);
  if (!match) return null;
  const type = match[1] as "@" | "/";
  const query = match[2];
  return { type, query, start: caret - query.length - 1 };
}

const TYPE_ACCENT: Record<string, string> = {
  Rule: "bg-amber-50 text-amber-700 border-amber-200",
  "Data Model": "bg-sky-50 text-sky-700 border-sky-200",
  API: "bg-violet-50 text-violet-700 border-violet-200",
  Trigger: "bg-rose-50 text-rose-700 border-rose-200",
  Action: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Workflow: "bg-indigo-50 text-indigo-700 border-indigo-200",
  "AI Agent": "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
  "MCP Server": "bg-slate-100 text-slate-600 border-slate-200",
};

function ChatComposer({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
}) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const pendingCaret = useRef<number | null>(null);
  const [trigger, setTrigger] = useState<Trigger | null>(null);
  const [active, setActive] = useState(0);

  // Restore caret after a programmatic insert (controlled value change).
  useEffect(() => {
    if (pendingCaret.current != null && taRef.current) {
      const pos = pendingCaret.current;
      pendingCaret.current = null;
      taRef.current.focus();
      taRef.current.setSelectionRange(pos, pos);
    }
  }, [value]);

  const mentions = useMemo<RegistryAsset[]>(() => {
    if (!trigger || trigger.type !== "@") return [];
    const q = trigger.query.toLowerCase();
    return REGISTRY_ASSETS.filter(
      (a) =>
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.type.toLowerCase().includes(q) ||
        a.domain.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
    ).slice(0, 8);
  }, [trigger]);

  const commands = useMemo<PromptCommand[]>(() => {
    if (!trigger || trigger.type !== "/") return [];
    const q = trigger.query.toLowerCase();
    return PROMPT_COMMANDS.filter(
      (c) =>
        !q ||
        c.command.toLowerCase().includes(q) ||
        c.label.toLowerCase().includes(q)
    );
  }, [trigger]);

  const items: (RegistryAsset | PromptCommand)[] =
    trigger?.type === "@" ? mentions : trigger?.type === "/" ? commands : [];
  const open = trigger != null && items.length > 0;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    const caret = e.target.selectionStart ?? newValue.length;
    const prevValue = value;
    onChange(newValue);

    const det = detectTrigger(newValue, caret);
    setTrigger((prev) => {
      // Continue an open session only while the caret stays inside the same
      // "/" or "@" token the session started from.
      if (prev) {
        return det && det.type === prev.type && det.start === prev.start ? det : null;
      }
      // Otherwise open a session ONLY when this edit just produced a bare "/" or
      // "@" at the caret (empty query, caret right after the trigger char). Editing
      // pre-filled prose like "@employees" or "approve / deny" yields a non-empty
      // query, so the menu never reopens from "/" or "@" already in the text.
      const justTypedTrigger =
        newValue !== prevValue &&
        det != null &&
        det.query === "" &&
        caret === det.start + 1;
      return justTypedTrigger ? det : null;
    });
    setActive(0);
  };

  const select = (item: RegistryAsset | PromptCommand) => {
    const ta = taRef.current;
    if (!ta || !trigger) return;
    const caret = ta.selectionStart ?? value.length;
    const before = value.slice(0, trigger.start);
    const after = value.slice(caret);
    const insert =
      trigger.type === "@"
        ? `@${(item as RegistryAsset).name} `
        : `${(item as PromptCommand).template}\n`;
    const newValue = before + insert + after;
    pendingCaret.current = (before + insert).length;
    onChange(newValue);
    setTrigger(null);
    setActive(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (open) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((i) => (i + 1) % items.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((i) => (i - 1 + items.length) % items.length);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        select(items[active]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setTrigger(null);
        return;
      }
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="relative">
      {open && (
        <div className="absolute bottom-full mb-2 left-0 right-0 z-20 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
          <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400 border-b border-slate-100 bg-slate-50/70">
            {trigger?.type === "@" ? "Reference an artifact" : "Insert a prompt template"}
          </div>
          <ul className="py-1">
            {items.map((item, idx) => {
              const isMention = trigger?.type === "@";
              const a = item as RegistryAsset;
              const c = item as PromptCommand;
              return (
                <li key={isMention ? a.id : c.command}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      select(item);
                    }}
                    className={cn(
                      "w-full text-left px-3 py-2 flex items-start gap-2.5 transition-colors",
                      idx === active ? "bg-[#3AD7C5]/15" : "hover:bg-slate-50"
                    )}
                  >
                    {isMention ? (
                      <>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-slate-800 truncate">
                            {a.name}
                          </span>
                          <span className="block text-xs text-slate-400 truncate">
                            {a.domain}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "shrink-0 mt-0.5 rounded border px-1.5 py-0.5 text-[10px] font-medium",
                            TYPE_ACCENT[a.type] ?? "bg-slate-100 text-slate-600 border-slate-200"
                          )}
                        >
                          {a.type}
                        </span>
                      </>
                    ) : (
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-800">
                            {c.label}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">
                            {c.command}
                          </span>
                        </span>
                        <span className="block text-xs text-slate-400 truncate">
                          {c.description}
                        </span>
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <Textarea
        ref={taRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onClick={() => setTrigger(null)}
        onBlur={() => setTrigger(null)}
        onKeyUp={(e) => {
          // Moving the caret should never reopen the menu — only dismiss it.
          if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) setTrigger(null);
        }}
        placeholder="Ask for a change — try / for a template or @ to reference an artifact…"
        className="min-h-[64px] max-h-40 resize-none pr-12 text-sm focus-visible:ring-[#3AD7C5]"
      />
      <Button
        size="icon"
        onClick={onSubmit}
        disabled={!value.trim()}
        className="absolute bottom-2 right-2 h-8 w-8 bg-primary hover:bg-primary/90 disabled:opacity-40"
      >
        <Send className="w-4 h-4" />
      </Button>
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
            ? "bg-primary text-primary-foreground rounded-br-md"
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
  const { setCurrentStage } = useBuilder();
  const [tab, setTab] = useState("preview");

  return (
    <div className="flex-1 flex flex-col min-h-0 min-w-0">
      <Tabs value={tab} onValueChange={setTab} className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-slate-200 bg-white shrink-0">
          <TabsList className="bg-slate-100 h-9">
            <TabsTrigger value="preview" className="text-sm data-[state=active]:bg-white">
              <Eye className="w-4 h-4 mr-1.5" /> Preview
            </TabsTrigger>
            <TabsTrigger value="assets" className="text-sm data-[state=active]:bg-white">
              <Code2 className="w-4 h-4 mr-1.5" /> Assets
            </TabsTrigger>
          </TabsList>

          <Button onClick={() => setCurrentStage(3)} className="bg-primary hover:bg-primary/90 text-primary-foreground">
            Continue to Test <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>

        <TabsContent value="preview" className="flex-1 min-h-0 m-0 overflow-y-auto">
          <PreviewCanvas />
        </TabsContent>
        <TabsContent value="assets" className="flex-1 min-h-0 m-0 overflow-hidden">
          <AssetsViewer />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function PreviewCanvas() {
  const { colors, labels } = useBuilder();

  return (
    <div className="min-h-full bg-slate-100 p-8 flex flex-col items-center">
      <div className="mb-4 flex items-center gap-2 text-xs font-medium text-slate-500">
        <MonitorSmartphone className="w-4 h-4" />
        Employee view · click any label to edit
      </div>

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
            className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-primary transition-colors"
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
    <span className="absolute -top-2 -right-2 hidden group-hover:flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground shadow ring-2 ring-white">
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
