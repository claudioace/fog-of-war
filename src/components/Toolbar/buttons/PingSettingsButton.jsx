import { appController } from '../../../controllers/appController';
import { usePingStore } from '../../../store/usePingStore';
import ToolbarButton from './ToolbarButton';

export default function PingSettingsButton() {
  const isSettingsOpen = usePingStore((state) => state.isSettingsOpen);

  return (
    <ToolbarButton
      toolId="pingSettings"
      isActive={isSettingsOpen}
      onClick={appController.togglePingSettingsModal}
    />
  );
}
