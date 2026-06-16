import { useBuilder } from "./BuilderContext";
import {
  REGISTRY_ASSETS,
  plainName,
  ConflictRule,
  ConflictCategory,
} from "./mockData";
import { Button } from "@/components/ui/button";
import { Copy, Swords, Users } from "lucide-react";

const nameOf = (id: string) => {
  const a = REGISTRY_ASSETS.find((x) => x.id === id);
  return a ? plainName(a) : id;
};

type CategoryStyle = {
  label: string;
  Icon: typeof Copy;
  wrap: string;
  icon: string;
  title: string;
  body: string;
  res: string;
  chip: string;
  btn: string;
};

// Each conflict category gets its own accent so the three kinds of clash are
// distinguishable at a glance, while staying non-blocking (one-click resolve).
const CATEGORY_STYLES: Record<ConflictCategory, CategoryStyle> = {
  duplicate: {
    label: "Duplicate",
    Icon: Copy,
    wrap: "border-amber-200 bg-amber-50",
    icon: "text-amber-600",
    title: "text-amber-900",
    body: "text-amber-800/80",
    res: "text-amber-800/70",
    chip: "bg-amber-100 text-amber-700",
    btn: "border-amber-300 bg-white text-amber-800 hover:bg-amber-100",
  },
  fighting: {
    label: "Overlap",
    Icon: Swords,
    wrap: "border-orange-200 bg-orange-50",
    icon: "text-orange-600",
    title: "text-orange-900",
    body: "text-orange-800/80",
    res: "text-orange-800/70",
    chip: "bg-orange-100 text-orange-700",
    btn: "border-orange-300 bg-white text-orange-800 hover:bg-orange-100",
  },
  audience: {
    label: "Audience",
    Icon: Users,
    wrap: "border-violet-200 bg-violet-50",
    icon: "text-violet-600",
    title: "text-violet-900",
    body: "text-violet-800/80",
    res: "text-violet-800/70",
    chip: "bg-violet-100 text-violet-700",
    btn: "border-violet-300 bg-white text-violet-800 hover:bg-violet-100",
  },
};

export function ConflictBanner({ compact = false }: { compact?: boolean } = {}) {
  const { conflicts, toggleAsset } = useBuilder();
  if (conflicts.length === 0) return null;

  return (
    <div className="space-y-2">
      {conflicts.map((c) => (
        <ConflictCard
          key={c.ids.join("+")}
          conflict={c}
          compact={compact}
          onResolve={() => toggleAsset(c.removeId)}
        />
      ))}
    </div>
  );
}

function ConflictCard({
  conflict,
  compact,
  onResolve,
}: {
  conflict: ConflictRule;
  compact: boolean;
  onResolve: () => void;
}) {
  const s = CATEGORY_STYLES[conflict.category];
  const Icon = s.Icon;
  return (
    <div className={`rounded-lg border ${s.wrap} px-4 py-3`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-4 h-4 ${s.icon} mt-0.5 shrink-0`} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded ${s.chip}`}
            >
              {s.label}
            </span>
            <span className={`text-sm font-semibold leading-tight ${s.title}`}>
              {conflict.title}
            </span>
          </div>
          {!compact && (
            <p className={`text-xs mt-1 leading-relaxed ${s.body}`}>
              {conflict.explanation}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className={`text-[11px] ${s.res}`}>{conflict.resolution}</span>
            <Button
              size="sm"
              variant="outline"
              onClick={onResolve}
              className={`h-7 px-2.5 text-xs ${s.btn}`}
            >
              Remove {nameOf(conflict.removeId)}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
