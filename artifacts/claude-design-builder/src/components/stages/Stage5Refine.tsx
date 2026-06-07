import { useBuilder } from "../BuilderContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ArrowRight, Palette, Type, LayoutTemplate } from "lucide-react";

export function Stage5Refine() {
  const { colors, setColors, labels, setLabels, spacing, setSpacing, setCurrentStage } = useBuilder();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">UI Refinement</h2>
        <p className="text-slate-500 mt-1">Configure theme, copy, and layout preferences.</p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-5 space-y-6">
          {/* Colors */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Palette className="w-4 h-4" /> Theme Colors
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              {Object.entries(colors).map(([key, val]) => (
                <div key={key} className="grid grid-cols-3 gap-2 items-center">
                  <Label className="text-xs font-medium capitalize text-slate-600">{key}</Label>
                  <div className="col-span-2 flex items-center gap-2">
                    <input 
                      type="color" 
                      value={val as string} 
                      onChange={e => setColors({ ...colors, [key]: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                    />
                    <Input 
                      value={val as string}
                      onChange={e => setColors({ ...colors, [key]: e.target.value })}
                      className="h-8 font-mono text-xs uppercase"
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Labels */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Type className="w-4 h-4" /> Key Labels
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              {Object.entries(labels).map(([key, val]) => (
                <div key={key} className="space-y-1">
                  <Label className="text-xs font-medium text-slate-600">{key === 'ptoBalance' ? 'Balance Title' : key === 'ptoType' ? 'Dropdown Label' : 'Submit Button'}</Label>
                  <Input 
                    value={val as string}
                    onChange={e => setLabels({ ...labels, [key]: e.target.value })}
                    className="h-8 text-sm"
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Spacing */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <LayoutTemplate className="w-4 h-4" /> Layout Spacing
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <Select value={spacing} onValueChange={setSpacing}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select spacing" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="compact">Compact (Dense)</SelectItem>
                  <SelectItem value="default">Default (Standard)</SelectItem>
                  <SelectItem value="spacious">Spacious (Relaxed)</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        <div className="col-span-7">
          <Card className="shadow-sm h-full flex flex-col">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-semibold">Live Preview</CardTitle>
              <CardDescription>Changes apply instantly based on settings</CardDescription>
            </CardHeader>
            <CardContent className="p-0 flex-1 bg-slate-100 relative">
              <div className="absolute inset-0 p-6 overflow-y-auto">
                
                {/* Simulated Mini App Render */}
                <div 
                  className="bg-white border rounded-xl shadow-md overflow-hidden transition-all duration-300"
                  style={{
                    padding: spacing === 'compact' ? '12px' : spacing === 'spacious' ? '32px' : '24px',
                    borderColor: 'var(--border)'
                  }}
                >
                  <h3 className="font-semibold text-lg border-b pb-4 mb-4" style={{ color: colors.primary }}>
                    {labels.ptoBalance}
                  </h3>
                  
                  <div className="bg-slate-50 rounded-lg p-4 mb-6 border border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="text-sm text-slate-500">Remaining</div>
                      <div className="text-3xl font-bold" style={{ color: colors.success }}>12 <span className="text-sm font-normal text-slate-400">days</span></div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-slate-500">Total</div>
                      <div className="text-xl font-medium text-slate-700">20 <span className="text-xs font-normal text-slate-400">days</span></div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">{labels.ptoType}</Label>
                      <Select defaultValue="vacation">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="vacation">Vacation</SelectItem>
                          <SelectItem value="sick">Sick Leave</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">Dates</Label>
                      <Input type="text" placeholder="Select dates..." />
                    </div>

                    <div className="pt-2">
                      <Button className="w-full text-white transition-colors" style={{ backgroundColor: colors.primary }}>
                        {labels.submitButton}
                      </Button>
                    </div>
                  </div>
                </div>

              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-200">
        <Button onClick={() => setCurrentStage(6)} className="bg-blue-600 hover:bg-blue-700">
          Finish & Test App <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
