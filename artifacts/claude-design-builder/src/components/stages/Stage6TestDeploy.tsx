import { useState } from "react";
import { useBuilder } from "../BuilderContext";
import { useNavigation } from "../NavigationContext";
import { MOCK_DATA } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, GitBranchPlus, Download, Code2, Play, GitBranch, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function Stage6TestDeploy() {
  const data = MOCK_DATA.test;
  const { toast } = useToast();
  const { addPageDeployment, closeBuilder } = useBuilder();
  const { setActiveSection } = useNavigation();
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [activeRole, setActiveRole] = useState("employee");

  const pageName = "Global PTO Request";

  const handleAddToPipeline = () => {
    setIsAdding(true);
    setTimeout(() => {
      addPageDeployment(pageName);
      setIsAdding(false);
      setIsAdded(true);
      toast({
        title: "Added to Deployment Pipeline",
        description: "Your page build was queued under Deployment → Build & Deploy.",
        variant: "default",
      });
    }, 1200);
  };

  const goToPipeline = () => {
    closeBuilder();
    setActiveSection("build-deploy");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Test & Deploy</h2>
          <p className="text-slate-500 mt-1">Review test coverage and add this page to the deployment pipeline.</p>
        </div>
        {!isAdded ? (
          <Button
            onClick={handleAddToPipeline}
            disabled={isAdding}
            className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[220px]"
          >
            {isAdding ? (
              <span className="flex items-center">Adding...</span>
            ) : (
              <span className="flex items-center"><GitBranchPlus className="w-4 h-4 mr-2" /> Add to Deployment Pipeline</span>
            )}
          </Button>
        ) : (
          <div className="flex items-center gap-3">
            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 px-4 py-2 text-sm shadow-none">
              <CheckCircle2 className="w-4 h-4 mr-2" /> Added to Pipeline
            </Badge>
            <Button onClick={goToPipeline} variant="outline" className="border-emerald-200 text-emerald-700 hover:bg-emerald-50">
              View in Build & Deploy <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Test Scenarios</CardTitle>
                <div className="flex gap-2">
                  <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">{data.testingResults.testsCasesPassed} Passed</Badge>
                  <Badge variant="outline" className="bg-slate-50 text-slate-500 border-slate-200">{data.testingResults.testCasesFailed} Failed</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs value={activeRole} onValueChange={setActiveRole} className="w-full">
                <div className="bg-slate-50 p-2 border-b border-slate-100">
                  <TabsList className="bg-transparent border-0 h-8">
                    <TabsTrigger value="employee" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-xs">Employee Tests</TabsTrigger>
                    <TabsTrigger value="manager" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-xs">Manager Tests</TabsTrigger>
                    <TabsTrigger value="admin" className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-xs">Admin Tests</TabsTrigger>
                  </TabsList>
                </div>
                
                <div className="p-4 space-y-3">
                  {activeRole === 'employee' && (
                    <>
                      <TestRow title="Renders PTO Balance correctly from FaaS" status="pass" />
                      <TestRow title="Location rules filter PTO types dropdown" status="pass" />
                      <TestRow title="Prevents submit if requested > remaining" status="pass" />
                      <TestRow title="Workflow triggers on successful form submit" status="pass" />
                    </>
                  )}
                  {activeRole === 'manager' && (
                    <>
                      <TestRow title="Loads team pending requests" status="pass" />
                      <TestRow title="Approve button triggers ApproveRequest workflow" status="pass" />
                      <TestRow title="Deny button triggers DenyRequest workflow" status="pass" />
                    </>
                  )}
                  {activeRole === 'admin' && (
                    <>
                      <TestRow title="Loads all company requests (read-only)" status="pass" />
                      <TestRow title="Compliance summary aggregates correctly" status="pass" />
                    </>
                  )}
                </div>
              </Tabs>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Code2 className="w-5 h-5 text-slate-500" /> Generated Source
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 bg-[#0d1117] rounded-b-lg overflow-hidden">
              <Tabs defaultValue="html" className="w-full">
                <TabsList className="bg-black/50 border-b border-white/10 rounded-none w-full justify-start p-0 h-10">
                  <TabsTrigger value="html" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-500 data-[state=active]:bg-transparent data-[state=active]:text-white text-slate-400">index.html</TabsTrigger>
                  <TabsTrigger value="css" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-500 data-[state=active]:bg-transparent data-[state=active]:text-white text-slate-400">styles.css</TabsTrigger>
                  <TabsTrigger value="js" className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-500 data-[state=active]:bg-transparent data-[state=active]:text-white text-slate-400">app.js</TabsTrigger>
                </TabsList>
                <div className="p-4 font-mono text-sm text-slate-300 overflow-x-auto min-h-[200px]">
                  <TabsContent value="html" className="m-0 mt-2">
                    <pre><code>{data.generatedCode.html}</code></pre>
                  </TabsContent>
                  <TabsContent value="css" className="m-0 mt-2">
                    <pre><code>{data.generatedCode.css}</code></pre>
                  </TabsContent>
                  <TabsContent value="js" className="m-0 mt-2">
                    <pre><code>{data.generatedCode.javascript}</code></pre>
                  </TabsContent>
                </div>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="col-span-1 space-y-6">
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-blue-500" /> Deployment Meta
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Version</div>
                <code className="text-sm text-slate-800 bg-slate-100 px-2 py-1 rounded">{data.testingResults.deploymentVersion}</code>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Suggested Commit</div>
                <div className="text-sm p-3 bg-slate-50 border border-slate-200 rounded font-mono text-slate-600">
                  feat(pto): auto-generated global PTO request app from builder
                </div>
              </div>
              <div>
                 <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Manifest</div>
                 <pre className="text-xs p-3 bg-[#0d1117] text-slate-300 rounded font-mono overflow-x-auto">
                   {data.generatedCode.manifest}
                 </pre>
              </div>

              {isAdded && (
                <Button variant="outline" className="w-full mt-4 flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" /> Download Bundle
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function TestRow({ title, status }: { title: string, status: 'pass' | 'fail' }) {
  return (
    <div className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-md shadow-sm">
      <div className="flex items-center gap-3">
        {status === 'pass' ? 
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" /> : 
          <XCircle className="w-5 h-5 text-red-500 shrink-0" />
        }
        <span className="text-sm text-slate-700">{title}</span>
      </div>
      <Badge variant="outline" className={status === 'pass' ? 'text-emerald-600 bg-emerald-50 border-emerald-200' : 'text-red-600 bg-red-50 border-red-200'}>
        {status.toUpperCase()}
      </Badge>
    </div>
  );
}
