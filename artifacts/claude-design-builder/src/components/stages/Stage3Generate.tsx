import { useBuilder } from "../BuilderContext";
import { MOCK_DATA } from "@/data/mockData";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { ArrowRight, LayoutTemplate, Link2, FileCheck, Workflow, CheckCircle2 } from "lucide-react";
import { Fragment } from "react";

export function Stage3Generate() {
  const { setCurrentStage, generateChecklist, setGenerateChecklist } = useBuilder();
  const data = MOCK_DATA.stage3;

  const toggleCheck = (key: string) => {
    setGenerateChecklist(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const isAllChecked = 
    generateChecklist['roles'] && 
    generateChecklist['bindings'] && 
    generateChecklist['validation'] && 
    generateChecklist['workflows'];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Generated Specification</h2>
        <p className="text-slate-500 mt-1">Review the logical components inferred from the prompt.</p>
      </div>

      <div className="grid grid-cols-4 gap-6">
        <div className="col-span-3">
          <Tabs defaultValue="tree" className="w-full">
            <TabsList className="w-full justify-start bg-slate-100 p-1">
              <TabsTrigger value="tree" className="flex items-center gap-2"><LayoutTemplate className="w-4 h-4" /> Component Tree</TabsTrigger>
              <TabsTrigger value="bindings" className="flex items-center gap-2"><Link2 className="w-4 h-4" /> Data Bindings</TabsTrigger>
              <TabsTrigger value="validation" className="flex items-center gap-2"><FileCheck className="w-4 h-4" /> Validation</TabsTrigger>
              <TabsTrigger value="workflows" className="flex items-center gap-2"><Workflow className="w-4 h-4" /> Workflows</TabsTrigger>
            </TabsList>
            
            <div className="mt-4 border border-slate-200 rounded-lg bg-white overflow-hidden shadow-sm">
              <TabsContent value="tree" className="m-0 p-0">
                <div className="p-4 space-y-6">
                  {data.roles.map(role => (
                    <div key={role.name} className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-slate-800 uppercase tracking-wider">{role.name}</Badge>
                        <code className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{role.visibility}</code>
                      </div>
                      <div className="pl-4 border-l-2 border-slate-100 space-y-4">
                        {role.sections.map(section => (
                          <div key={section.title} className="bg-slate-50 p-3 rounded-md border border-slate-100">
                            <div className="font-medium text-sm text-slate-900 mb-2">{section.title} <span className="text-slate-400 font-normal ml-2">({section.component})</span></div>
                            <div className="space-y-2">
                              {section.children.map(child => (
                                <div key={child.id} className="text-sm bg-white p-2 rounded border border-slate-200 flex flex-col gap-1">
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline">{child.type}</Badge>
                                    <span className="font-medium">{child.id}</span>
                                  </div>
                                  {'fields' in child && (
                                    <div className="pl-2 mt-1 space-y-1">
                                      {child.fields?.map(f => (
                                        <div key={f.name} className="text-xs text-slate-600 flex items-center gap-2">
                                          <span>- {f.name} ({f.type})</span>
                                          {f.required && <span className="text-red-500">*</span>}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="bindings" className="m-0 p-0">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      <TableHead>Component</TableHead>
                      <TableHead>FaaS Function</TableHead>
                      <TableHead>Refresh Trigger</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.dataBindings.map(binding => (
                      <TableRow key={binding.component}>
                        <TableCell className="font-medium text-sm">{binding.component}</TableCell>
                        <TableCell className="text-sm font-mono text-blue-600">{binding.faasFunction}</TableCell>
                        <TableCell className="text-xs text-slate-500">{binding.refresh}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TabsContent>

              <TabsContent value="validation" className="m-0 p-0">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      <TableHead>Rule</TableHead>
                      <TableHead>Applies To</TableHead>
                      <TableHead>Checks</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.validationRules.map(rule => (
                      <TableRow key={rule.name}>
                        <TableCell className="font-medium text-sm">{rule.name}</TableCell>
                        <TableCell className="text-sm">{rule.appliesTo}</TableCell>
                        <TableCell className="text-xs">
                          <ul className="list-disc pl-4 space-y-1">
                            {rule.checks.map(check => <li key={check} className="text-slate-600">{check}</li>)}
                          </ul>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TabsContent>

              <TabsContent value="workflows" className="m-0 p-0">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      <TableHead>Workflow</TableHead>
                      <TableHead>Trigger</TableHead>
                      <TableHead>Outputs</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.workflowIntegrations.map(wf => (
                      <TableRow key={wf.workflow}>
                        <TableCell className="font-medium text-sm text-purple-700">{wf.workflow}</TableCell>
                        <TableCell className="text-sm">{wf.trigger}</TableCell>
                        <TableCell className="text-xs text-slate-500">{wf.outputs}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TabsContent>
            </div>
          </Tabs>
        </div>

        <div className="col-span-1">
          <Card className="shadow-sm sticky top-6">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-500" /> Review Checklist
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox id="chk-roles" checked={!!generateChecklist['roles']} onCheckedChange={() => toggleCheck('roles')} />
                <label htmlFor="chk-roles" className="text-sm font-medium leading-none cursor-pointer">Roles & Views correct</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="chk-bind" checked={!!generateChecklist['bindings']} onCheckedChange={() => toggleCheck('bindings')} />
                <label htmlFor="chk-bind" className="text-sm font-medium leading-none cursor-pointer">Data bindings mapped</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="chk-val" checked={!!generateChecklist['validation']} onCheckedChange={() => toggleCheck('validation')} />
                <label htmlFor="chk-val" className="text-sm font-medium leading-none cursor-pointer">Validation rules present</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="chk-wf" checked={!!generateChecklist['workflows']} onCheckedChange={() => toggleCheck('workflows')} />
                <label htmlFor="chk-wf" className="text-sm font-medium leading-none cursor-pointer">Workflows integrated</label>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <Button 
                  onClick={() => setCurrentStage(4)} 
                  disabled={!isAllChecked}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Proceed to Mapping <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                {!isAllChecked && (
                  <p className="text-xs text-center text-slate-500 mt-2">Complete checklist to proceed</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
