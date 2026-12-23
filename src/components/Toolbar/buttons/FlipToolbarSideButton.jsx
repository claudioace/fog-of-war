import { appController } from '../../../controllers/appController';
import { useToolbarStore } from '../../../store/useToolbarStore';
import './ToolbarButton.css';

export default function FlipToolbarSideButton() {
  const orientation = useToolbarStore((state) => state.orientation);
  const isHorizontal = orientation === 'horizontal';

  return (
    <button
      type="button"
      className="toolbar-button"
      onClick={appController.flipToolbarSide}
      title={isHorizontal ? 'Move toolbar top/bottom' : 'Move toolbar left/right'}
      aria-label={isHorizontal ? 'Move toolbar top/bottom' : 'Move toolbar left/right'}
    >
      <svg
        className={`toolbar-button__icon ${
          isHorizontal ? 'toolbar-button__icon--rotated-90' : ''
        }`}
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <line x1="3" y1="4" x2="3" y2="20" />
        <line x1="21" y1="4" x2="21" y2="20" />
        <line x1="6" y1="12" x2="18" y2="12" />
        <polyline points="9 9 6 12 9 15" />
        <polyline points="15 9 18 12 15 15" />
      </svg>
    </button>
  );
}
