import { appController } from '../../../controllers/appController';
import { useToolbarStore } from '../../../store/useToolbarStore';
import ToolbarButton from './ToolbarButton';

export default function ConfigureToolbarButton() {
  const isConfiguring = useToolbarStore((state) => state.isConfiguring);

  return (
    <ToolbarButton
      toolId="configureToolbar"
      isActive={isConfiguring}
      onClick={appController.toggleConfigureToolbar}
    />
  );
}
