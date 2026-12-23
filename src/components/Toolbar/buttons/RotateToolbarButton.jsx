import { appController } from '../../../controllers/appController';
import { useToolbarStore } from '../../../store/useToolbarStore';
import './ToolbarButton.css';

export default function RotateToolbarButton() {
  const orientation = useToolbarStore((state) => state.orientation);
  const isVertical = orientation === 'vertical';

  return (
    <button
      type="button"
      className="toolbar-button"
      onClick={appController.rotateToolbar}
      title={isVertical ? 'Switch to horizontal toolbar' : 'Switch to vertical toolbar'}
      aria-label={isVertical ? 'Switch to horizontal toolbar' : 'Switch to vertical toolbar'}
    >
      <span
        className={`material-symbols-outlined toolbar-button__icon ${
          isVertical ? 'toolbar-button__icon--rotated-90' : ''
        }`}
      >
        screen_rotation_up
      </span>
    </button>
  );
}
