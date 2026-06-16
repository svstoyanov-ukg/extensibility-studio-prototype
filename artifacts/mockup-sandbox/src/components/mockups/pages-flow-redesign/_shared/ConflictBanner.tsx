import { useBuilder } from "./BuilderContext";
import { REGISTRY_ASSETS, plainName, ConflictRule } from "./mockData";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

const nameOf = (id: string) => {
  const a = REGISTRY_ASSETS.find((x) => x.id === id);
  return a ? plainName(a) : id;
};

export function ConflictBanner({ compact = false }: { compact?: boolean } = {}) {
  const { conflicts, toggleAsset } = useBuilder();
  if (conflicts.length === 0) return null;

  return (
    <div className="space-y-2">
      {conflicts.map((c) => (
        <ConflictCard key={c.ids.join("+")} conflict={c} compact={compact} onResolve={() => toggleAsset(c.removeId)} />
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
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-amber-900 leading-tight">
            {conflict.title}
          </div>
          {!compact && (
            <p className="text-xs text-amber-800/80 mt-0.5 leading-relaxed">
              {conflict.explanation}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className="text-[11px] text-amber-800/70">
              {conflict.resolution}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={onResolve}
              className="h-7 px-2.5 text-xs border-amber-300 bg-white text-amber-800 hover:bg-amber-100"
            >
              Remove {nameOf(conflict.removeId)}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
