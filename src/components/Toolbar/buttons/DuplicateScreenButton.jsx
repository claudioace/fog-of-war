import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import './ToolbarButton.css';

export default function DuplicateScreenButton() {
  const isPlayerWindowOpen = useVisorStore(
    (state) => state.isPlayerWindowOpen
  );

  return (
    <button
      type="button"
      className={`toolbar-button ${
        isPlayerWindowOpen ? 'toolbar-button--active' : ''
      }`}
      onClick={appController.togglePlayerWindow}
      aria-pressed={isPlayerWindowOpen}
      title="Toggle Player Screen"
      aria-label="Toggle Player Screen"
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        open_in_new
      </span>
    </button>
  );
}
