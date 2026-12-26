import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import ToolbarButton from './ToolbarButton';

export default function EraserButton() {
  const isActive = useVisorStore((state) => state.activeTool === 'eraser');

  return (
    <ToolbarButton
      toolId="eraser"
      label="Borrador"
      isActive={isActive}
      onClick={appController.toggleEraserTool}
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        ink_eraser
      </span>
    </ToolbarButton>
  );
}
