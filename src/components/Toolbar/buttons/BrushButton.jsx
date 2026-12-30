import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import ToolbarButton from './ToolbarButton';

export default function BrushButton() {
  const isActive = useVisorStore((state) => state.activeTool === 'brush');
  const hasMap = useVisorStore((state) => Boolean(state.imageUrl));

  return (
    <ToolbarButton
      toolId="brush"
      isActive={isActive}
      disabled={!hasMap}
      onClick={appController.toggleBrushTool}
    />
  );
}
