import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import ToolbarButton from './ToolbarButton';

export default function EraserButton() {
  const isActive = useVisorStore((state) => state.activeTool === 'eraser');
  const hasMap = useVisorStore((state) => Boolean(state.imageUrl));

  return (
    <ToolbarButton
      toolId="eraser"
      isActive={isActive}
      disabled={!hasMap}
      onClick={appController.toggleEraserTool}
    />
  );
}
