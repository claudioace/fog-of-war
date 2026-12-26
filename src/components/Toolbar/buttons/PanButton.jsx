import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import ToolbarButton from './ToolbarButton';

export default function PanButton() {
  const isActive = useVisorStore((state) => state.activeTool === 'pan');

  return (
    <ToolbarButton
      toolId="pan"
      label="Mover"
      isActive={isActive}
      onClick={appController.togglePanTool}
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        pan_tool
      </span>
    </ToolbarButton>
  );
}
