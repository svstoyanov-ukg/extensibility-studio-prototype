import { BuilderProvider, useBuilder } from "./components/BuilderContext";
import { Shell } from "./components/Shell";
import { StageRegistry } from "./components/stages/StageRegistry";
import { Stage2Prompt } from "./components/stages/Stage2Prompt";
import { Stage5Refine } from "./components/stages/Stage5Refine";
import { Stage6TestDeploy } from "./components/stages/Stage6TestDeploy";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function StageRenderer() {
  const { currentStage } = useBuilder();
  
  switch (currentStage) {
    case 1: return <StageRegistry />;
    case 2: return <Stage2Prompt />;
    case 3: return <Stage5Refine />;
    case 4: return <Stage6TestDeploy />;
    default: return <StageRegistry />;
  }
}

function Home() {
  return (
    <BuilderProvider>
      <Shell>
        <StageRenderer />
      </Shell>
    </BuilderProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
