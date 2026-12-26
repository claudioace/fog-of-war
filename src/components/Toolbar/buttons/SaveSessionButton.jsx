import { appController } from '../../../controllers/appController';
import ToolbarButton from './ToolbarButton';

export default function SaveSessionButton() {
  return (
    <ToolbarButton
      toolId="saveSession"
      label="Guardar"
      onClick={appController.saveSession}
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        save
      </span>
    </ToolbarButton>
  );
}
