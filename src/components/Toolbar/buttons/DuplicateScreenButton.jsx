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
      label="Jugadores"
      isActive={isPlayerWindowOpen}
      onClick={appController.togglePlayerWindow}
    >
      <span className="material-symbols-outlined toolbar-button__icon">
        open_in_new
      </span>
    </ToolbarButton>
  );
}
