import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { BookOpen, Search, Lightbulb, Tag } from "lucide-react";
import { GLOSSARY } from "./glossaryData";
import { useLearning } from "./LearningContext";

// A plain-language glossary. Opens on its own from Help, or deep-linked to a
// single term from an InfoTip "what's this?".
export function GlossaryDialog() {
  const { glossaryOpen, glossaryTermId, closeGlossary } = useLearning();
  const [query, setQuery] = useState("");
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // When deep-linked to a term, scroll it into view and clear any search.
  useEffect(() => {
    if (!glossaryOpen || !glossaryTermId) return;
    setQuery("");
    const t = setTimeout(() => {
      itemRefs.current[glossaryTermId]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 80);
    return () => clearTimeout(t);
  }, [glossaryOpen, glossaryTermId]);

  const q = query.trim().toLowerCase();
  const terms = q
    ? GLOSSARY.filter(
        (t) =>
          t.term.toLowerCase().includes(q) ||
          t.short.toLowerCase().includes(q) ||
          (t.aka?.toLowerCase().includes(q) ?? false)
      )
    : GLOSSARY;

  return (
    <Dialog open={glossaryOpen} onOpenChange={(v) => !v && closeGlossary()}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden gap-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-slate-100">
          <DialogTitle className="flex items-center gap-2 text-slate-900">
            <span className="w-8 h-8 rounded-lg bg-[#005151] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-[#E5FF1E]" />
            </span>
            Plain-language glossary
          </DialogTitle>
          <DialogDescription>
            Every term you'll see in here, explained without the jargon.
          </DialogDescription>
          <div className="relative mt-3">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search terms…"
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#005151]/20 focus:border-[#005151]/40"
            />
          </div>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto px-6 py-4 space-y-3">
          {terms.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-10">
              No terms match “{query}”.
            </p>
          ) : (
            terms.map((t) => {
              const highlighted = t.id === glossaryTermId && !q;
              return (
                <div
                  key={t.id}
                  ref={(el) => {
                    itemRefs.current[t.id] = el;
                  }}
                  className={cn(
                    "rounded-xl border p-4 transition-colors",
                    highlighted
                      ? "border-[#005151]/40 bg-[#005151]/[0.04] ring-1 ring-[#005151]/15"
                      : "border-slate-200 bg-white"
                  )}
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-bold text-slate-900">{t.term}</h4>
                    {t.aka && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 bg-slate-100 rounded px-1.5 py-0.5">
                        <Tag className="w-2.5 h-2.5" /> also called {t.aka}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {t.long}
                  </p>
                  {t.example && (
                    <div className="mt-2.5 flex items-start gap-2 rounded-lg bg-[#E5FF1E]/10 border border-[#005151]/10 px-3 py-2">
                      <Lightbulb className="w-3.5 h-3.5 text-[#005151] mt-0.5 shrink-0" />
                      <p className="text-xs text-slate-700 leading-relaxed">
                        <span className="font-semibold text-slate-800">Example: </span>
                        {t.example}
                      </p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
