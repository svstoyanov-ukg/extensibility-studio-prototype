import { BuilderProvider, useBuilder } from "./_shared/BuilderContext";
import { NavigationProvider } from "./_shared/NavigationContext";
import { PagesProvider, usePages } from "./_shared/PagesContext";
import { LearningProvider } from "./_shared/LearningContext";
import { Header, BuilderWorkspace } from "./_shared/BuilderShell";
import { PagesScreen } from "./_shared/PagesScreen";
import { PageDetailView } from "./_shared/PageDetailView";
import { AssetDetailDrawer } from "./_shared/AssetDetailDrawer";
import { OnboardingDialog } from "./_shared/OnboardingDialog";
import { GlossaryDialog } from "./_shared/GlossaryDialog";
import { Toaster } from "@/components/ui/toaster";

function PagesArea() {
  const { selectedPageId } = usePages();
  return selectedPageId ? <PageDetailView /> : <PagesScreen />;
}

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
              <PagesArea />
            </div>
          </main>
        )}
      </div>
      <AssetDetailDrawer />
      <OnboardingDialog />
      <GlossaryDialog />
      <Toaster />
    </div>
  );
}

export function PagesFlowRedesign() {
  return (
    <NavigationProvider>
      <BuilderProvider>
        <PagesProvider>
          <LearningProvider>
            <FlowInner />
          </LearningProvider>
        </PagesProvider>
      </BuilderProvider>
    </NavigationProvider>
  );
}
