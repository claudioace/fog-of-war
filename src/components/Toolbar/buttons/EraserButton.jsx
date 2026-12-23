import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import './ToolbarButton.css';

export default function EraserButton() {
  const isActive = useVisorStore((state) => state.activeTool === 'eraser');

  return (
    <button
      type="button"
      className={`toolbar-button ${isActive ? 'toolbar-button--active' : ''}`}
      onClick={appController.toggleEraserTool}
      aria-pressed={isActive}
      title="Eraser tool"
      aria-label="Eraser tool"
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        ink_eraser
      </span>
    </button>
  );
}
