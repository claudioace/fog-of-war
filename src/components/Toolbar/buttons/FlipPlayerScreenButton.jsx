import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import './ToolbarButton.css';

export default function FlipPlayerScreenButton() {
  const isPlayerWindowOpen = useVisorStore(
    (state) => state.isPlayerWindowOpen
  );
  const isPlayerFlipped = useVisorStore((state) => state.isPlayerFlipped);

  return (
    <button
      type="button"
      className={`toolbar-button ${
        isPlayerWindowOpen && isPlayerFlipped ? 'toolbar-button--active' : ''
      }`}
      onClick={appController.togglePlayerFlipped}
      disabled={!isPlayerWindowOpen}
      aria-pressed={isPlayerWindowOpen && isPlayerFlipped}
      title="Rotate Player Screen 180°"
      aria-label="Rotate Player Screen 180°"
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        screen_rotation
      </span>
    </button>
  );
}
