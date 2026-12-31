import { appController } from '../../../controllers/appController';
import { useHotkeysStore } from '../../../store/useHotkeysStore';
import ToolbarButton from './ToolbarButton';

export default function HotkeysButton() {
  const isModalOpen = useHotkeysStore((state) => state.isModalOpen);

  return (
    <ToolbarButton
      toolId="hotkeys"
      isActive={isModalOpen}
      onClick={appController.toggleHotkeysModal}
    />
  );
}
