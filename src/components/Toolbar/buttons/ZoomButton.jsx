import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import ToolbarButton from './ToolbarButton';

export default function ZoomButton() {
  const isActive = useVisorStore((state) => state.activeTool === 'zoom');
  const hasMap = useVisorStore((state) => Boolean(state.imageUrl));

  return (
    <ToolbarButton
      toolId="zoom"
      isActive={isActive}
      disabled={!hasMap}
      onClick={appController.toggleZoomTool}
    />
  );
}
