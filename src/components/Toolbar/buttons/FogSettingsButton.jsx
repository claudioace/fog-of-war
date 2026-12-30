import { appController } from '../../../controllers/appController';
import { useFogStore } from '../../../store/useFogStore';
import ToolbarButton from './ToolbarButton';

export default function FogSettingsButton() {
  const isSettingsOpen = useFogStore((state) => state.isSettingsOpen);

  return (
    <ToolbarButton
      toolId="settings"
      isActive={isSettingsOpen}
      onClick={appController.toggleSettingsModal}
    />
  );
}
