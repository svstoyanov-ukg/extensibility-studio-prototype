import { useBuilder } from "../BuilderContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Type, Sparkles, User, Briefcase, Shield } from "lucide-react";
import { useMemo } from "react";

export function Stage2Prompt() {
  const { prompt, setPrompt, setCurrentStage } = useBuilder();

  const words = useMemo(() => prompt.trim().split(/\s+/).filter(Boolean).length, [prompt]);
  const tokens = Math.round(words * 1.33);

  const insertText = (text: string) => {
    setPrompt(prompt + (prompt.endsWith('\n') ? '' : '\n\n') + text);
  };

  const hasEmployee = prompt.toLowerCase().includes("employee");
  const hasManager = prompt.toLowerCase().includes("manager");
  const hasAdmin = prompt.toLowerCase().includes("admin");

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">App Generation Prompt</h2>
          <p className="text-slate-500 mt-1">Define the UI and logic requirements for the application.</p>
        </div>
        <div className="flex items-center gap-4 text-sm text-slate-500 font-medium bg-slate-100 px-3 py-1.5 rounded-full">
          <div className="flex items-center gap-1.5">
            <Type className="w-4 h-4" />
            {words} words
          </div>
          <div className="w-1 h-1 rounded-full bg-slate-300" />
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-blue-500" />
            ~{tokens} tokens
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-4">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => insertText("EMPLOYEE VIEW:\n- Can view balance\n- Can request time off")}>
              <User className="w-3 h-3 mr-1.5" /> + Employee Section
            </Button>
            <Button variant="outline" size="sm" onClick={() => insertText("MANAGER VIEW:\n- Can approve/deny requests\n- View team calendar")}>
              <Briefcase className="w-3 h-3 mr-1.5" /> + Manager Section
            </Button>
            <Button variant="outline" size="sm" onClick={() => insertText("ADMIN VIEW:\n- System-wide reports\n- Configuration")}>
              <Shield className="w-3 h-3 mr-1.5" /> + Admin Section
            </Button>
          </div>
          
          <Textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="min-h-[400px] font-mono text-sm leading-relaxed p-4 bg-slate-50 border-slate-200 focus-visible:ring-blue-500"
            placeholder="Describe the application you want to build..."
          />
        </div>

        <div className="col-span-1 space-y-4">
          <Card className="bg-slate-50 border-slate-200 shadow-sm h-full">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-medium">Parsed Structure Preview</CardTitle>
              <CardDescription className="text-xs">Live detection of intent</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Detected Roles</h4>
                <div className="space-y-2">
                  <div className={`flex items-center justify-between p-2 rounded border ${hasEmployee ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200 opacity-50'}`}>
                    <div className="flex items-center gap-2">
                      <User className={`w-4 h-4 ${hasEmployee ? 'text-blue-500' : 'text-slate-400'}`} />
                      <span className={`text-sm font-medium ${hasEmployee ? 'text-blue-900' : 'text-slate-500'}`}>Employee</span>
                    </div>
                    {hasEmployee && <Badge variant="outline" className="bg-white text-blue-700 border-blue-200">Found</Badge>}
                  </div>
                  <div className={`flex items-center justify-between p-2 rounded border ${hasManager ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200 opacity-50'}`}>
                    <div className="flex items-center gap-2">
                      <Briefcase className={`w-4 h-4 ${hasManager ? 'text-emerald-500' : 'text-slate-400'}`} />
                      <span className={`text-sm font-medium ${hasManager ? 'text-emerald-900' : 'text-slate-500'}`}>Manager</span>
                    </div>
                    {hasManager && <Badge variant="outline" className="bg-white text-emerald-700 border-emerald-200">Found</Badge>}
                  </div>
                  <div className={`flex items-center justify-between p-2 rounded border ${hasAdmin ? 'bg-purple-50 border-purple-200' : 'bg-white border-slate-200 opacity-50'}`}>
                    <div className="flex items-center gap-2">
                      <Shield className={`w-4 h-4 ${hasAdmin ? 'text-purple-500' : 'text-slate-400'}`} />
                      <span className={`text-sm font-medium ${hasAdmin ? 'text-purple-900' : 'text-slate-500'}`}>Admin</span>
                    </div>
                    {hasAdmin && <Badge variant="outline" className="bg-white text-purple-700 border-purple-200">Found</Badge>}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-200">
        <Button onClick={() => setCurrentStage(3)} className="bg-blue-600 hover:bg-blue-700">
          Generate Specifications <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
