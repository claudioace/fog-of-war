import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import ToolbarButton from './ToolbarButton';

export default function ZoomButton() {
  const isActive = useVisorStore((state) => state.activeTool === 'zoom');

  return (
    <ToolbarButton
      toolId="zoom"
      label="Zoom"
      isActive={isActive}
      onClick={appController.toggleZoomTool}
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        zoom_in
      </span>
    </ToolbarButton>
  );
}
