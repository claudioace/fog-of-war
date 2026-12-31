import { appController } from '../../../controllers/appController';
import { useFogStore } from '../../../store/useFogStore';
import ToolbarButton from './ToolbarButton';

export default function FogSettingsButton() {
  const isSettingsOpen = useFogStore((state) => state.isSettingsOpen);

  return (
    <ToolbarButton
      toolId="fogSettings"
      isActive={isSettingsOpen}
      onClick={appController.toggleFogSettingsModal}
    />
  );
}
