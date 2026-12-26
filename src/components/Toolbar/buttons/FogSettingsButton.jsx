import { appController } from '../../../controllers/appController';
import { useFogStore } from '../../../store/useFogStore';
import ToolbarButton from './ToolbarButton';

export default function FogSettingsButton() {
  const isSettingsOpen = useFogStore((state) => state.isSettingsOpen);

  return (
    <ToolbarButton
      toolId="settings"
      label="Ajustes"
      isActive={isSettingsOpen}
      onClick={appController.toggleSettingsModal}
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        tune
      </span>
    </ToolbarButton>
  );
}
