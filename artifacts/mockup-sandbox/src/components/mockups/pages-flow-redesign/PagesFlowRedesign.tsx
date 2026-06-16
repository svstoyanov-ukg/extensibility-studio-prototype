import { BuilderProvider, useBuilder } from "./_shared/BuilderContext";
import { NavigationProvider } from "./_shared/NavigationContext";
import { Header, BuilderWorkspace } from "./_shared/BuilderShell";
import { PagesScreen } from "./_shared/PagesScreen";
import { AssetDetailDrawer } from "./_shared/AssetDetailDrawer";
import { Toaster } from "@/components/ui/toaster";

function FlowInner() {
  const { builderOpen } = useBuilder();

  return (
    <div className="h-screen overflow-hidden bg-slate-50 flex flex-col font-sans antialiased text-slate-900">
      <Header builderOpen={builderOpen} />
      <div className="flex-1 flex flex-col overflow-hidden min-h-0">
        {builderOpen ? (
          <BuilderWorkspace />
        ) : (
          <main className="flex-1 overflow-y-auto p-6 md:p-8">
            <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
              <PagesScreen />
            </div>
          </main>
        )}
      </div>
      <AssetDetailDrawer />
      <Toaster />
    </div>
  );
}

export function PagesFlowRedesign() {
  return (
    <NavigationProvider>
      <BuilderProvider>
        <FlowInner />
      </BuilderProvider>
    </NavigationProvider>
  );
}
