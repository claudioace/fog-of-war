import { appController } from '../../../controllers/appController';
import { useFogStore } from '../../../store/useFogStore';
import './ToolbarButton.css';

export default function FogSettingsButton() {
  const isSettingsOpen = useFogStore((state) => state.isSettingsOpen);

  return (
    <button
      type="button"
      className={`toolbar-button ${isSettingsOpen ? 'toolbar-button--active' : ''}`}
      onClick={appController.toggleSettingsModal}
      aria-pressed={isSettingsOpen}
      title="Fog & Ping settings"
      aria-label="Fog & Ping settings"
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        tune
      </span>
    </button>
  );
}
