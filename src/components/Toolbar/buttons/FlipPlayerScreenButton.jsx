import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import ToolbarButton from './ToolbarButton';

export default function FlipPlayerScreenButton() {
  const isPlayerWindowOpen = useVisorStore(
    (state) => state.isPlayerWindowOpen
  );
  const isPlayerFlipped = useVisorStore((state) => state.isPlayerFlipped);

  return (
    <ToolbarButton
      toolId="flipPlayer"
      isActive={isPlayerWindowOpen && isPlayerFlipped}
      disabled={!isPlayerWindowOpen}
      onClick={appController.togglePlayerFlipped}
    />
  );
}
