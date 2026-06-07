import { useState } from "react";
import { useBuilder } from "../BuilderContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CheckCircle2, Files, ShieldCheck, Clock } from "lucide-react";

const TABS = [
  { id: "approvals", label: "Approvals" },
  { id: "audit", label: "Audit Log" },
  { id: "conformance", label: "Conformance" },
];

export function GovernanceScreen() {
  const { pageDeployments, markGovernanceApproved } = useBuilder();
  const [tab, setTab] = useState("approvals");

  // Only pages that have been deployed to sandbox and passed tests are eligible
  // for governance review.
  const pending = pageDeployments.filter(
    (p) => p.sandboxDeployed && p.testsPassed && !p.governanceApproved
  );
  const completed = pageDeployments.filter((p) => p.governanceApproved);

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
            <h3 className="text-base font-semibold text-slate-900">Pending Review ({pending.length})</h3>
            {pending.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg shadow-sm py-12 flex flex-col items-center justify-center text-center">
                <div className="w-10 h-10 rounded-full border border-emerald-200 bg-emerald-50 flex items-center justify-center mb-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
                <p className="text-sm text-slate-500">All caught up! No pending approvals.</p>
                <p className="text-xs text-slate-400 mt-1">Pages appear here once they pass tests in the Test Center.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pending.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white border border-slate-200 rounded-lg px-4 py-3 shadow-sm flex items-center gap-4"
                  >
                    <div className="w-9 h-9 rounded-md bg-slate-100 flex items-center justify-center shrink-0">
                      <Files className="w-4 h-4 text-slate-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm text-slate-900 truncate">{p.name}</div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] tracking-wide shadow-none gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Sandbox deployed
                        </Badge>
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] tracking-wide shadow-none gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Tests passed
                        </Badge>
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] tracking-wide shadow-none gap-1">
                          <Clock className="w-3 h-3" /> Awaiting approval
                        </Badge>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => markGovernanceApproved(p.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> Approve
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h3 className="text-base font-semibold text-slate-900">Completed ({completed.length})</h3>
            {completed.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg shadow-sm py-8 flex items-center justify-center text-center">
                <p className="text-sm text-slate-400">No completed approvals yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {completed.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white border border-slate-200 rounded-lg px-4 py-3 shadow-sm flex items-center gap-4"
                  >
                    <div className="w-9 h-9 rounded-md bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm text-slate-900 truncate">{p.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Approved for review{p.submitted ? " · promoted to production" : " · ready to submit"}
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 shrink-0 shadow-none">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approved
                    </Badge>
                  </div>
                ))}
              </div>
            )}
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
