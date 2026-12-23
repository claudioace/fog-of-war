import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import './ToolbarButton.css';

export default function PanButton() {
  const activeTool = useVisorStore((state) => state.activeTool);
  const isActive = activeTool === 'pan';

  return (
    <button
      type="button"
      className={`toolbar-button ${isActive ? 'toolbar-button--active' : ''}`}
      onClick={appController.togglePanTool}
      aria-pressed={isActive}
      title="Pan / Move map"
      aria-label="Pan / Move map"
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        pan_tool
      </span>
    </button>
  );
}
