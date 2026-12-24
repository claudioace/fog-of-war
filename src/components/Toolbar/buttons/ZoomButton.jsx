import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import './ToolbarButton.css';

export default function ZoomButton() {
  const isActive = useVisorStore((state) => state.activeTool === 'zoom');

  return (
    <button
      type="button"
      className={`toolbar-button ${isActive ? 'toolbar-button--active' : ''}`}
      onClick={appController.toggleZoomTool}
      aria-pressed={isActive}
      title="Zoom tool"
      aria-label="Zoom tool"
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        zoom_in
      </span>
    </button>
  );
}
