import { appController } from '../../../controllers/appController';
import './ToolbarButton.css';

export default function SaveSessionButton() {
  return (
    <button
      type="button"
      className="toolbar-button"
      onClick={appController.saveSession}
      title="Save session (.fow)"
      aria-label="Save session"
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        save
      </span>
    </button>
  );
}
