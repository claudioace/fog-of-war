import { Children } from 'react';
import { appController } from '../../controllers/appController';
import { useToolbarStore } from '../../store/useToolbarStore';
import './Toolbar.css';

const GRID_ROWS = 2;
const GRID_COLUMNS = 7;

const TOGGLE_ARROWS = {
  top: { open: '▲', closed: '▼' },
  bottom: { open: '▼', closed: '▲' },
  left: { open: '◀', closed: '▶' },
  right: { open: '▶', closed: '◀' },
};

export default function Toolbar({ children }) {
  const isOpen = useToolbarStore((state) => state.isOpen);
  const orientation = useToolbarStore((state) => state.orientation);
  const horizontalSide = useToolbarStore((state) => state.horizontalSide);
  const verticalSide = useToolbarStore((state) => state.verticalSide);

  const isVertical = orientation === 'vertical';
  const activeSide = isVertical ? verticalSide : horizontalSide;
  const totalSlots = GRID_ROWS * GRID_COLUMNS;
  const childArray = Children.toArray(children);

  const rows = isVertical ? GRID_COLUMNS : GRID_ROWS;
  const columns = isVertical ? GRID_ROWS : GRID_COLUMNS;
  const toggleArrow = TOGGLE_ARROWS[activeSide][isOpen ? 'open' : 'closed'];

  return (
    <header
      className={`toolbar toolbar--${orientation} toolbar--${activeSide} ${
        isOpen ? 'toolbar--open' : 'toolbar--closed'
      }`}
      aria-label="DM Toolbar"
    >
      <div className="toolbar__content">
        <div
          className={`toolbar__grid toolbar__grid--${orientation} toolbar__grid--customizing`}
          style={{
            '--toolbar-grid-rows': rows,
            '--toolbar-grid-columns': columns,
          }}
        >
          {Array.from({ length: totalSlots }, (_, index) => (
            <div key={index} className="toolbar__cell">
              {childArray[index] ?? null}
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="toolbar__toggle-button"
        onClick={appController.toggleToolbarOpen}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Collapse toolbar' : 'Expand toolbar'}
      >
        {toggleArrow}
      </button>
    </header>
  );
}
