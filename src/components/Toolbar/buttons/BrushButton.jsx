import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import ToolbarButton from './ToolbarButton';

export default function BrushButton() {
  const isActive = useVisorStore((state) => state.activeTool === 'brush');

  return (
    <ToolbarButton
      toolId="brush"
      label="Pincel"
      isActive={isActive}
      onClick={appController.toggleBrushTool}
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        brush
      </span>
    </ToolbarButton>
  );
}
