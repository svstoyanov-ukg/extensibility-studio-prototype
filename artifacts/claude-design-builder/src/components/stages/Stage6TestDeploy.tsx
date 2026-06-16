import { useState } from "react";
import { useBuilder } from "../BuilderContext";
import { useNavigation } from "../NavigationContext";
import { MOCK_DATA } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  GitBranchPlus,
  Download,
  FileCode2,
  FileJson,
  FileText,
  Globe,
  GitBranch,
  Copy,
  ArrowRight,
  Files,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type GeneratedFile = {
  name: string;
  type: string;
  size: string;
  icon: typeof FileCode2;
};

const GENERATED_FILES: GeneratedFile[] = [
  { name: "index.html", type: "Markup", size: "2.4 KB", icon: FileCode2 },
  { name: "styles.css", type: "Stylesheet", size: "3.1 KB", icon: FileCode2 },
  { name: "app.js", type: "JavaScript", size: "1.8 KB", icon: FileCode2 },
  { name: "manifest.json", type: "Manifest", size: "0.5 KB", icon: FileJson },
  { name: "assets/icon.svg", type: "Asset", size: "1.2 KB", icon: FileCode2 },
];

const GIT_REPO_URL = "https://git.ukg.dev/ext-studio/global-pto-request.git";
const GIT_BRANCH = "feature/global-pto-request";

export function Stage6TestDeploy() {
  const data = MOCK_DATA.test;
  const { toast } = useToast();
  const { addPageDeployment, closeBuilder } = useBuilder();
  const { setActiveSection } = useNavigation();
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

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

  const handleExport = (label: string) => {
    toast({
      title: `${label} started`,
      description: `Generating ${label.toLowerCase()} for ${pageName}…`,
      variant: "default",
    });
  };

  const handleCopyGit = () => {
    navigator.clipboard?.writeText(GIT_REPO_URL).catch(() => {});
    toast({
      title: "Repository URL copied",
      description: GIT_REPO_URL,
      variant: "default",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Test &amp; Deploy</h2>
          <p className="text-slate-500 mt-1">Review the generated files and choose where this page goes next.</p>
        </div>
        {isAdded && (
          <div className="flex items-center gap-3">
            <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 px-4 py-2 text-sm shadow-none">
              <CheckCircle2 className="w-4 h-4 mr-2" /> Added to Pipeline
            </Badge>
            <Button onClick={goToPipeline} variant="outline" className="border-primary/30 text-primary hover:bg-primary/5">
              View in Build &amp; Deploy <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Files className="w-5 h-5 text-slate-500" /> Generated Files
                </CardTitle>
                <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200">
                  {GENERATED_FILES.length} files
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ul className="divide-y divide-slate-100">
                {GENERATED_FILES.map((file) => {
                  const FileIcon = file.icon;
                  return (
                    <li key={file.name} className="flex items-center justify-between px-4 py-3 hover:bg-slate-50/70 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-md bg-primary/5 border border-primary/10 flex items-center justify-center shrink-0">
                          <FileIcon className="w-[18px] h-[18px] text-primary" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-800 truncate font-mono">{file.name}</div>
                          <div className="text-xs text-slate-400">{file.type}</div>
                        </div>
                      </div>
                      <span className="text-xs text-slate-500 tabular-nums shrink-0">{file.size}</span>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-slate-500" /> Git Repository
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1.5">Repository URL</div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded px-3 py-2 font-mono truncate">
                    {GIT_REPO_URL}
                  </code>
                  <Button variant="outline" size="icon" onClick={handleCopyGit} className="shrink-0" aria-label="Copy repository URL">
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <GitBranch className="w-4 h-4 text-slate-400" />
                <span>Branch</span>
                <code className="text-slate-700 bg-slate-100 px-2 py-0.5 rounded font-mono text-xs">{GIT_BRANCH}</code>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1.5">Clone</div>
                <pre className="text-xs p-3 bg-[#0d1117] text-slate-300 rounded font-mono overflow-x-auto">
                  git clone {GIT_REPO_URL}
                </pre>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="col-span-1 space-y-6">
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50">
              <CardTitle className="text-sm font-semibold">Actions</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-2.5">
              {!isAdded ? (
                <Button
                  onClick={handleAddToPipeline}
                  disabled={isAdding}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground justify-start"
                >
                  {isAdding ? (
                    <span className="flex items-center">Adding…</span>
                  ) : (
                    <span className="flex items-center"><GitBranchPlus className="w-4 h-4 mr-2" /> Add to Deployment Pipeline</span>
                  )}
                </Button>
              ) : (
                <Button onClick={goToPipeline} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground justify-start">
                  <ArrowRight className="w-4 h-4 mr-2" /> Open in Build &amp; Deploy
                </Button>
              )}
              <Button variant="outline" onClick={() => handleExport("Export as PDF")} className="w-full justify-start">
                <FileText className="w-4 h-4 mr-2" /> Export as PDF
              </Button>
              <Button variant="outline" onClick={() => handleExport("Export as Standalone HTML")} className="w-full justify-start">
                <Globe className="w-4 h-4 mr-2" /> Export as Standalone HTML
              </Button>
              <Button variant="outline" onClick={() => handleExport("Download Bundle")} className="w-full justify-start">
                <Download className="w-4 h-4 mr-2" /> Download Bundle (.zip)
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-primary" /> Deployment Meta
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
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
