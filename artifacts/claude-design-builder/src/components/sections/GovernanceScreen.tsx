import { useState } from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

const TABS = [
  { id: "approvals", label: "Approvals" },
  { id: "audit", label: "Audit Log" },
  { id: "conformance", label: "Conformance" },
];

export function GovernanceScreen() {
  const [tab, setTab] = useState("approvals");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Governance Center</h2>
        <p className="text-slate-500 mt-1">Manage approvals, review audit trails, and monitor conformance gates.</p>
      </div>

      <div className="border-b border-slate-200 flex items-center gap-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "px-3 pb-2.5 pt-1 text-sm border-b-2 transition-colors",
              tab === t.id
                ? "border-emerald-600 text-emerald-700 font-medium"
                : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "approvals" ? (
        <div className="space-y-6">
          <section className="space-y-3">
            <h3 className="text-base font-semibold text-slate-900">Pending Review (0)</h3>
            <div className="bg-white border border-slate-200 rounded-lg shadow-sm py-12 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full border border-emerald-200 bg-emerald-50 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <p className="text-sm text-slate-500">All caught up! No pending approvals.</p>
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-base font-semibold text-slate-900">Completed (0)</h3>
            <div className="bg-white border border-slate-200 rounded-lg shadow-sm py-8 flex items-center justify-center text-center">
              <p className="text-sm text-slate-400">No completed approvals yet.</p>
            </div>
          </section>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm py-16 text-center text-sm text-slate-400">
          {TABS.find((t) => t.id === tab)?.label} will appear here.
        </div>
      )}
    </div>
  );
}
