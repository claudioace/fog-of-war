import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import './ToolbarButton.css';

export default function BrushButton() {
  const isActive = useVisorStore((state) => state.activeTool === 'brush');

  return (
    <button
      type="button"
      className={`toolbar-button ${isActive ? 'toolbar-button--active' : ''}`}
      onClick={appController.toggleBrushTool}
      aria-pressed={isActive}
      title="Fog brush tool"
      aria-label="Fog brush tool"
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        brush
      </span>
    </button>
  );
}
