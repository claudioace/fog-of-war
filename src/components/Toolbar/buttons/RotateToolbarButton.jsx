import { appController } from '../../../controllers/appController';
import { useToolbarStore } from '../../../store/useToolbarStore';
import ToolbarButton from './ToolbarButton';

export default function RotateToolbarButton() {
  const orientation = useToolbarStore((state) => state.orientation);
  const isVertical = orientation === 'vertical';

  return (
    <ToolbarButton
      toolId="rotateToolbar"
      label="Rotar barra"
      onClick={appController.rotateToolbar}
    >
      <span
        className={`material-symbols-outlined toolbar-button__icon ${
          isVertical ? 'toolbar-button__icon--rotated-90' : ''
        }`}
      >
        screen_rotation_up
      </span>
    </ToolbarButton>
  );
}
