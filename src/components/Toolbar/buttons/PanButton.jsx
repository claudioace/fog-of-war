import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import ToolbarButton from './ToolbarButton';

export default function PanButton() {
  const isActive = useVisorStore((state) => state.activeTool === 'pan');
  const hasMap = useVisorStore((state) => Boolean(state.imageUrl));

  return (
    <ToolbarButton
      toolId="pan"
      isActive={isActive}
      disabled={!hasMap}
      onClick={appController.togglePanTool}
    />
  );
}
