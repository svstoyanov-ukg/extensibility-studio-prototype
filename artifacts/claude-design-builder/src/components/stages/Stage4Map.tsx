import { useBuilder } from "../BuilderContext";
import { MOCK_DATA } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Link, Check, Component, Layers } from "lucide-react";

export function Stage4Map() {
  const { setCurrentStage } = useBuilder();
  const data = MOCK_DATA.stage4.mappings;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Artifact Mapping</h2>
        <p className="text-slate-500 mt-1">Wire logical UI components to registered platform primitives.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card className="border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-slate-50 p-4 border-b border-slate-200 grid grid-cols-3 gap-4 items-center">
            <div className="font-semibold text-sm text-slate-600 flex items-center gap-2">
              <Component className="w-4 h-4" /> Frontend Component
            </div>
            <div className="text-center font-semibold text-sm text-slate-400">Connection</div>
            <div className="font-semibold text-sm text-slate-600 flex items-center justify-end gap-2">
              Platform Primitive <Layers className="w-4 h-4" />
            </div>
          </div>
          
          <div className="p-0 bg-slate-100/50 relative">
            <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-200" />
            
            {data.map((item, idx) => (
              <div key={idx} className="grid grid-cols-3 gap-4 p-4 border-b border-slate-100 hover:bg-white transition-colors relative z-10 group">
                <div className="flex justify-end pr-8 relative">
                  <div className="bg-white border border-slate-200 shadow-sm rounded-md px-4 py-3 text-sm font-medium w-full text-slate-800">
                    {item.component}
                  </div>
                  {/* Connector line left */}
                  <div className="absolute top-1/2 -right-4 w-12 h-px bg-blue-300 transform -translate-y-1/2 group-hover:bg-blue-500 transition-colors" />
                </div>
                
                <div className="flex items-center justify-center">
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 relative z-20 whitespace-nowrap">
                    <Link className="w-3 h-3 mr-1" /> {item.connection}
                  </Badge>
                </div>
                
                <div className="flex justify-start pl-8 relative">
                  {/* Connector line right */}
                  <div className="absolute top-1/2 -left-4 w-12 h-px bg-blue-300 transform -translate-y-1/2 group-hover:bg-blue-500 transition-colors" />
                  <div className="bg-slate-800 border border-slate-700 shadow-sm rounded-md px-4 py-3 text-sm font-mono text-emerald-400 w-full flex items-center justify-between">
                    <span>{item.primitive}</span>
                    <Check className="w-4 h-4 text-emerald-500" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-base font-semibold">Wiring Checklist</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="py-2 pl-4">Component</TableHead>
                  <TableHead className="py-2">Primitive Target</TableHead>
                  <TableHead className="py-2">Type</TableHead>
                  <TableHead className="py-2">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((item, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="pl-4 font-medium text-sm py-2">{item.component}</TableCell>
                    <TableCell className="font-mono text-xs py-2 text-slate-600">{item.primitive}</TableCell>
                    <TableCell className="text-xs py-2">{item.connection}</TableCell>
                    <TableCell className="py-2">
                      <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200 shadow-none text-[10px]">
                        {item.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end pt-4">
        <Button onClick={() => setCurrentStage(5)} className="bg-blue-600 hover:bg-blue-700">
          Refine UI Details <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
