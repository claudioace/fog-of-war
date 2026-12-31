import { appController } from '../../../controllers/appController';
import { useVisorStore } from '../../../store/useVisorStore';
import ToolbarButton from './ToolbarButton';

export default function ResetFogButton() {
  const hasMap = useVisorStore((state) => Boolean(state.imageUrl));

  return (
    <ToolbarButton
      toolId="resetFog"
      disabled={!hasMap}
      onClick={appController.resetFog}
    />
  );
}
