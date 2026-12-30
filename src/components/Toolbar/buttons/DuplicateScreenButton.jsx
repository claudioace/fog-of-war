import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import ToolbarButton from './ToolbarButton';

export default function DuplicateScreenButton() {
  const isPlayerWindowOpen = useVisorStore(
    (state) => state.isPlayerWindowOpen
  );

  return (
    <ToolbarButton
      toolId="playerScreen"
      isActive={isPlayerWindowOpen}
      onClick={appController.togglePlayerWindow}
    />
  );
}
