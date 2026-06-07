import { MOCK_DATA } from "@/data/mockData";
import { useBuilder } from "../BuilderContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Database, Workflow, ShieldAlert, Cpu } from "lucide-react";

export function Stage1Assess() {
  const { setCurrentStage } = useBuilder();
  const data = MOCK_DATA.stage1;

  const total = data.faasFunction.length + data.rulesEngine.length + data.dataExtensions.length + data.workflows.length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Inventory Assessment</h2>
        <p className="text-slate-500 mt-1">Review available backend primitives for the Global PTO system.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-500" />
              FaaS Functions
            </CardTitle>
            <Badge variant="secondary" className="bg-blue-50 text-blue-700">{data.faasFunction.length}</Badge>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border border-slate-200 overflow-hidden">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow>
                    <TableHead className="py-2">Name</TableHead>
                    <TableHead className="py-2">Inputs / Outputs</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.faasFunction.map(item => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium py-2 text-sm">{item.name}</TableCell>
                      <TableCell className="py-2 text-xs text-slate-500">
                        {item.inputs.join(', ')} &rarr; {item.outputs}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              Rules Engine
            </CardTitle>
            <Badge variant="secondary" className="bg-red-50 text-red-700">{data.rulesEngine.length}</Badge>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border border-slate-200 overflow-hidden">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow>
                    <TableHead className="py-2">Rule Name</TableHead>
                    <TableHead className="py-2">Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.rulesEngine.map(item => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium py-2 text-sm">{item.name}</TableCell>
                      <TableCell className="py-2 text-xs text-slate-500">{item.description}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-500" />
              Data Extensions
            </CardTitle>
            <Badge variant="secondary" className="bg-emerald-50 text-emerald-700">{data.dataExtensions.length}</Badge>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border border-slate-200 overflow-hidden">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow>
                    <TableHead className="py-2">Extension</TableHead>
                    <TableHead className="py-2">Fields</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.dataExtensions.map(item => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium py-2 text-sm">{item.name}</TableCell>
                      <TableCell className="py-2 text-xs text-slate-500 truncate max-w-[200px]">{item.fields.join(', ')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Workflow className="w-4 h-4 text-purple-500" />
              Workflows
            </CardTitle>
            <Badge variant="secondary" className="bg-purple-50 text-purple-700">{data.workflows.length}</Badge>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border border-slate-200 overflow-hidden">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow>
                    <TableHead className="py-2">Workflow</TableHead>
                    <TableHead className="py-2">Trigger</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.workflows.map(item => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium py-2 text-sm">{item.name}</TableCell>
                      <TableCell className="py-2 text-xs text-slate-500">{item.trigger}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-lg shadow-sm">
        <div className="flex items-center gap-3">
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200 shadow-none text-base px-3 py-1">
            {total} Total Artifacts
          </Badge>
          <span className="text-sm text-slate-600">All required primitives found in registry.</span>
        </div>
        <Button onClick={() => setCurrentStage(2)} className="bg-blue-600 hover:bg-blue-700">
          Confirm & Continue to Prompt <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
