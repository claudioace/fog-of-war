import { appController } from '../../../controllers/appController';
import ToolbarButton from './ToolbarButton';

export default function PingButton() {
  return (
    <ToolbarButton
      toolId="ping"
      label="Ping"
      onClick={appController.triggerPing}
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        radar
      </span>
    </ToolbarButton>
  );
}
