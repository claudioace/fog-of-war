import { appController } from '../../../controllers/appController';
import './ToolbarButton.css';

export default function PingButton() {
  return (
    <button
      type="button"
      className="toolbar-button"
      onClick={appController.triggerPing}
      title="Ping cursor location"
      aria-label="Ping cursor location"
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        radar
      </span>
    </button>
  );
}
