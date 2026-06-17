import { useState } from "react";
import { PageRecord, AccessEntry, AccessKind } from "./pagesData";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Link2,
  Mail,
  Copy,
  Check,
  Code2,
  Users,
  User,
  Bot,
  Globe,
  Lock,
  Share2,
  Plus,
} from "lucide-react";

function SlackGlyph({ className }: { className?: string }) {
  // Simple monochrome stand-in for the Slack mark.
  return (
    <span className={cn("inline-flex items-center justify-center", className)}>
      <span className="text-[13px] font-bold tracking-tight">#</span>
    </span>
  );
}

const KIND_ICON: Record<AccessKind, typeof User> = {
  person: User,
  group: Users,
  agent: Bot,
};

function CopyField({ value, mono }: { value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };
  return (
    <div className="flex items-center gap-2">
      <code
        className={cn(
          "flex-1 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded px-3 py-2 truncate",
          mono && "font-mono"
        )}
      >
        {value}
      </code>
      <Button
        variant="outline"
        size="icon"
        onClick={copy}
        className="shrink-0 h-9 w-9"
        aria-label="Copy"
      >
        {copied ? (
          <Check className="w-4 h-4 text-emerald-600" />
        ) : (
          <Copy className="w-4 h-4" />
        )}
      </Button>
    </div>
  );
}

function AccessRow({ entry }: { entry: AccessEntry }) {
  const Icon = KIND_ICON[entry.kind];
  const isAgent = entry.kind === "agent";
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span
        className={cn(
          "w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0",
          isAgent
            ? "bg-[#005151] text-[#E5FF1E]"
            : "bg-[#005151]/10 text-[#005151]"
        )}
      >
        {isAgent ? <Bot className="w-4 h-4" /> : entry.initials}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-800 truncate">
            {entry.name}
          </span>
          {isAgent && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#005151] bg-[#E5FF1E]/30 rounded px-1.5 py-0.5">
              Agent
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500 leading-snug truncate">{entry.detail}</p>
      </div>
      <span className="text-xs font-medium text-slate-500 shrink-0 inline-flex items-center gap-1.5">
        <Icon className="w-3.5 h-3.5 text-slate-400" />
        {entry.access}
      </span>
    </div>
  );
}

type Channel = "link" | "embed" | "email" | "slack";

// Share & distribute, shown for Published pages only. Distribution channels
// (link, embed, email, Slack) plus who — and which agents — can reach the page.
export function SharePanel({ page }: { page: PageRecord }) {
  const [channel, setChannel] = useState<Channel>("link");

  if (page.status !== "Published") {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-white p-10 text-center">
        <Share2 className="w-8 h-8 text-slate-300 mx-auto" />
        <p className="text-sm font-semibold text-slate-700 mt-3">
          Not shareable yet
        </p>
        <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
          You can share a page once it's live. This one is{" "}
          <span className="font-medium">{page.status.toLowerCase()}</span> —
          publish it first, then come back to send it out.
        </p>
      </div>
    );
  }

  const url = `https://hr.ukg.app${page.route}`;
  const embed = `<iframe src="${url}" width="100%" height="640" style="border:0" title="${page.name}"></iframe>`;
  const mailto = `mailto:?subject=${encodeURIComponent(
    page.name
  )}&body=${encodeURIComponent(`Here's the ${page.name}: ${url}`)}`;

  const tabs: {
    id: Channel;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "link", label: "Link", icon: Link2 },
    { id: "embed", label: "Embed", icon: Code2 },
    { id: "email", label: "Email", icon: Mail },
    { id: "slack", label: "Slack", icon: SlackGlyph },
  ];

  return (
    <div className="space-y-6">
      {/* Distribute */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Share2 className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-900">Share &amp; distribute</h3>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Send people straight to this page, or drop it inside another tool.
        </p>

        <div className="mt-4 inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1 flex-wrap gap-1">
          {tabs.map((t) => {
            const active = channel === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setChannel(t.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-white text-[#005151] shadow-sm"
                    : "text-slate-500 hover:text-slate-900"
                )}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          {channel === "link" && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Direct link
              </p>
              <CopyField value={url} />
              <p className="text-[11px] text-slate-400">
                Only people allowed below can open it — sharing the link doesn't
                grant access.
              </p>
            </div>
          )}

          {channel === "embed" && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Embed code
              </p>
              <CopyField value={embed} mono />
              <p className="text-[11px] text-slate-400">
                Paste this into an intranet page or portal to show the page inline.
              </p>
            </div>
          )}

          {channel === "email" && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Email a link
              </p>
              <Button asChild className="bg-[#005151] hover:bg-[#003d3d] text-white">
                <a href={mailto}>
                  <Mail className="w-4 h-4 mr-1.5" /> Compose email
                </a>
              </Button>
              <p className="text-[11px] text-slate-400">
                Opens your mail app with the page name and link pre-filled.
              </p>
            </div>
          )}

          {channel === "slack" && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Post to Slack
              </p>
              <Button className="bg-[#005151] hover:bg-[#003d3d] text-white">
                <SlackGlyph className="mr-1.5 w-4 h-4" /> Send to a channel
              </Button>
              <p className="text-[11px] text-slate-400">
                Drops a tidy link card into the channel you choose.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Access controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          {page.visibility === "Public" ? (
            <Globe className="w-4 h-4 text-slate-400" />
          ) : (
            <Lock className="w-4 h-4 text-slate-400" />
          )}
          <h3 className="text-sm font-bold text-slate-900">Who can reach it</h3>
          <span className="ml-auto text-[11px] font-medium text-slate-500 bg-slate-100 rounded px-2 py-0.5">
            {page.visibility}
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          People, teams, and agents with access to this page. Agents like Bryte
          appear here too, so automated access is never hidden.
        </p>

        <div className="mt-3 divide-y divide-slate-100">
          {(page.access ?? []).map((entry) => (
            <AccessRow key={entry.id} entry={entry} />
          ))}
        </div>

        <Button
          variant="outline"
          size="sm"
          className="mt-3 text-[#005151] border-[#005151]/30 hover:bg-[#005151]/5"
        >
          <Plus className="w-3.5 h-3.5 mr-1.5" /> Add people or an agent
        </Button>
      </div>
    </div>
  );
}
