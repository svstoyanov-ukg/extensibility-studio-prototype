import { useBuilder } from "../BuilderContext";
import { StageRegistry } from "./StageRegistry";
import { Stage2Prompt } from "./Stage2Prompt";
import { Stage5Refine } from "./Stage5Refine";
import { Stage6TestDeploy } from "./Stage6TestDeploy";

export function StageRenderer({ registryOnly = false }: { registryOnly?: boolean } = {}) {
  const { currentStage } = useBuilder();

  if (registryOnly) return <StageRegistry showContinue={false} />;

  switch (currentStage) {
    case 1: return <StageRegistry />;
    case 2: return <Stage2Prompt />;
    case 3: return <Stage5Refine />;
    case 4: return <Stage6TestDeploy />;
    default: return <StageRegistry />;
  }
}
