import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Zap, ListChecks, Database, BarChart3, Rocket, Send, Boxes } from "lucide-react";

const TABS = [
  { id: "sandbox", label: "Sandbox Test", icon: Zap },
  { id: "runs", label: "Test Runs", icon: ListChecks },
  { id: "data", label: "Test Data", icon: Database },
  { id: "coverage", label: "Coverage", icon: BarChart3 },
];

export function TestCenterScreen() {
  const [tab, setTab] = useState("sandbox");
  const [method, setMethod] = useState("GET");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Test Center</h2>
        <p className="text-slate-500 mt-1">Run tests, manage test data, and monitor coverage.</p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-transparent border-b border-slate-200 rounded-none w-full justify-start p-0 h-auto gap-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <TabsTrigger
                key={t.id}
                value={t.id}
                className={cn(
                  "rounded-none border-b-2 border-transparent px-3 pb-2.5 pt-1 text-sm text-slate-500",
                  "data-[state=active]:border-emerald-600 data-[state=active]:text-emerald-700 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                )}
              >
                <Icon className="w-4 h-4 mr-1.5" /> {t.label}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      {tab === "sandbox" ? (
        <div className="space-y-4">
          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2 mb-2">
                <Boxes className="w-3.5 h-3.5" /> Select Deployed Extension
              </div>
              <div className="flex items-center gap-3">
                <Select>
                  <SelectTrigger className="flex-1 h-10 bg-white border-slate-200">
                    <SelectValue placeholder="Select an extension..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ext-global-pto-v1">ext-global-pto-v1</SelectItem>
                    <SelectItem value="pto-request-form-v2">pto-request-form-v2</SelectItem>
                    <SelectItem value="manager-approvals-v1">manager-approvals-v1</SelectItem>
                  </SelectContent>
                </Select>
                <Button className="bg-emerald-700 hover:bg-emerald-800 text-white shrink-0">
                  <Rocket className="w-4 h-4 mr-2" /> Deploy Pipeline
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2 mb-2">
                <Zap className="w-3.5 h-3.5" /> HTTP Request Tester
              </div>
              <div className="flex items-center gap-2">
                <Select value={method} onValueChange={setMethod}>
                  <SelectTrigger className="w-28 h-10 bg-white border-slate-200 font-mono text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GET">GET</SelectItem>
                    <SelectItem value="POST">POST</SelectItem>
                    <SelectItem value="PUT">PUT</SelectItem>
                    <SelectItem value="DELETE">DELETE</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  defaultValue="http://localhost:8090"
                  className="w-48 h-10 bg-white border-slate-200 font-mono text-sm shrink-0"
                />
                <Input
                  defaultValue="/health"
                  className="flex-1 h-10 bg-white border-slate-200 font-mono text-sm"
                />
                <Button className="bg-emerald-700 hover:bg-emerald-800 text-white shrink-0">
                  <Send className="w-4 h-4 mr-2" /> Send
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="shadow-sm">
          <CardContent className="py-16 text-center text-sm text-slate-400">
            {TABS.find((t) => t.id === tab)?.label} will appear here.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
