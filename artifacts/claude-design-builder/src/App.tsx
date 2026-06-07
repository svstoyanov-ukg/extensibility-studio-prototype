import { BuilderProvider, useBuilder } from "./components/BuilderContext";
import { Shell } from "./components/Shell";
import { Stage1Assess } from "./components/stages/Stage1Assess";
import { Stage2Prompt } from "./components/stages/Stage2Prompt";
import { Stage3Generate } from "./components/stages/Stage3Generate";
import { Stage4Map } from "./components/stages/Stage4Map";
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
    case 1: return <Stage1Assess />;
    case 2: return <Stage2Prompt />;
    case 3: return <Stage3Generate />;
    case 4: return <Stage4Map />;
    case 5: return <Stage5Refine />;
    case 6: return <Stage6TestDeploy />;
    default: return <Stage1Assess />;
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
