import { useBuilder } from "./BuilderContext";
import { StageRegistry } from "./StageRegistry";
import { StageSetup } from "./StageSetup";
import { Stage2Build } from "./Stage2Build";
import { Stage6TestDeploy } from "./Stage6TestDeploy";

export function StageRenderer({ registryOnly = false }: { registryOnly?: boolean } = {}) {
  const { currentStage } = useBuilder();

  if (registryOnly) return <StageRegistry showContinue={false} />;

  switch (currentStage) {
    case 1: return <StageSetup />;
    case 2: return <Stage2Build />;
    case 3: return <Stage6TestDeploy />;
    default: return <StageSetup />;
  }
}
