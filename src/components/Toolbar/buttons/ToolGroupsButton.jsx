import { appController } from '../../../controllers/appController';
import { useToolGroupsStore } from '../../../store/useToolGroupsStore';
import ToolbarButton from './ToolbarButton';

export default function ToolGroupsButton() {
  const isModalOpen = useToolGroupsStore((state) => state.isModalOpen);

  return (
    <ToolbarButton
      toolId="toolGroups"
      isActive={isModalOpen}
      onClick={appController.toggleToolGroupsModal}
    />
  );
}
