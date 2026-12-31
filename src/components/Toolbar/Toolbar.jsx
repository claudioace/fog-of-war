import { useRef } from 'react';
import { appController } from '../../controllers/appController';
import {
  TOOLBAR_CONFIG_CELL_INDEX,
  TOOLBAR_TOTAL_CELLS,
  useToolbarStore,
} from '../../store/useToolbarStore';
import { useToolGroupsStore } from '../../store/useToolGroupsStore';
import { TOOL_METADATA } from '../../utils/toolMetadata';
import RotateToolbarButton from './buttons/RotateToolbarButton';
import FlipToolbarSideButton from './buttons/FlipToolbarSideButton';
import LoadImageButton from './buttons/LoadImageButton';
import PanButton from './buttons/PanButton';
import EraserButton from './buttons/EraserButton';
import BrushButton from './buttons/BrushButton';
import ZoomButton from './buttons/ZoomButton';
import PingButton from './buttons/PingButton';
import SaveSessionButton from './buttons/SaveSessionButton';
import LoadSessionButton from './buttons/LoadSessionButton';
import FogSettingsButton from './buttons/FogSettingsButton';
import PingSettingsButton from './buttons/PingSettingsButton';
import DuplicateScreenButton from './buttons/DuplicateScreenButton';
import FlipPlayerScreenButton from './buttons/FlipPlayerScreenButton';
import ToolGroupsButton from './buttons/ToolGroupsButton';
import ConfigureToolbarButton from './buttons/ConfigureToolbarButton';
import ResetFogButton from './buttons/ResetFogButton';
import HotkeysButton from './buttons/HotkeysButton';
import './Toolbar.css';

const GRID_ROWS = 2;
const GRID_COLUMNS = 7;

const TOGGLE_ARROWS = {
  top: { open: '▲', closed: '▼' },
  bottom: { open: '▼', closed: '▲' },
  left: { open: '◀', closed: '▶' },
  right: { open: '▶', closed: '◀' },
};

const TOOLBAR_BUTTON_COMPONENTS = {
  rotateToolbar: RotateToolbarButton,
  flipToolbarSide: FlipToolbarSideButton,
  loadMap: LoadImageButton,
  pan: PanButton,
  eraser: EraserButton,
  brush: BrushButton,
  zoom: ZoomButton,
  ping: PingButton,
  saveSession: SaveSessionButton,
  loadSession: LoadSessionButton,
  fogSettings: FogSettingsButton,
  pingSettings: PingSettingsButton,
  playerScreen: DuplicateScreenButton,
  flipPlayer: FlipPlayerScreenButton,
  toolGroups: ToolGroupsButton,
  configureToolbar: ConfigureToolbarButton,
  resetFog: ResetFogButton,
  hotkeys: HotkeysButton,
};

export default function Toolbar() {
  const isOpen = useToolbarStore((state) => state.isOpen);
  const orientation = useToolbarStore((state) => state.orientation);
  const horizontalSide = useToolbarStore((state) => state.horizontalSide);
  const verticalSide = useToolbarStore((state) => state.verticalSide);
  const isConfiguring = useToolbarStore((state) => state.isConfiguring);
  const items = useToolbarStore((state) => state.items);
  const moveToolInToolbar = useToolbarStore((state) => state.moveToolInToolbar);
  const removeToolFromToolbar = useToolbarStore(
    (state) => state.removeToolFromToolbar
  );

  const nextZIndex = useToolGroupsStore((state) => state.nextZIndex);
  const dragState = useToolGroupsStore((state) => state.dragState);
  const setDragState = useToolGroupsStore((state) => state.setDragState);

  const toolDragStartRef = useRef(null);

  const isVertical = orientation === 'vertical';
  const activeSide = isVertical ? verticalSide : horizontalSide;
  const rows = isVertical ? GRID_COLUMNS : GRID_ROWS;
  const columns = isVertical ? GRID_ROWS : GRID_COLUMNS;
  const toggleArrow = TOGGLE_ARROWS[activeSide][isOpen ? 'open' : 'closed'];

  const handleToolPointerDown = (event, tool) => {
    if (!isConfiguring) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    toolDragStartRef.current = {
      tool,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
  };

  const handleToolPointerMove = (event) => {
    const info = toolDragStartRef.current;
    if (!info) return;
    const dx = event.clientX - info.startX;
    const dy = event.clientY - info.startY;
    if (!info.moved && Math.hypot(dx, dy) > 5) {
      info.moved = true;
    }
    if (info.moved) {
      const el = document.elementFromPoint(event.clientX, event.clientY);
      const cellEl = el?.closest('[data-drop-cell]');
      const toolboxEl = el?.closest('[data-drop-toolbox="true"]');

      let hoverCellIndex = null;
      if (cellEl && cellEl.dataset.dropToolbar === 'true') {
        const idx = Number(cellEl.dataset.dropCell);
        const isOccupied = items.some((i) => i.cellIndex === idx);
        if (idx >= 0 && idx < TOOLBAR_TOTAL_CELLS && !isOccupied) {
          hoverCellIndex = idx;
        }
      }

      const canRemove = info.tool.id !== 'configureToolbar';
      setDragState({
        tool: info.tool,
        sourceGroupId: null,
        sourceToolbar: true,
        x: event.clientX,
        y: event.clientY,
        hoverCellIndex,
        hoverToolbox: canRemove && Boolean(toolboxEl) && hoverCellIndex === null,
      });
    }
  };

  const handleToolPointerUp = (event) => {
    const info = toolDragStartRef.current;
    if (!info) return;
    event.currentTarget.releasePointerCapture(event.pointerId);

    const currentDrag = useToolGroupsStore.getState().dragState;
    if (!info.moved && info.tool.id === 'configureToolbar') {
      appController.toggleConfigureToolbar();
    } else if (info.moved && currentDrag) {
      if (
        currentDrag.hoverCellIndex !== null &&
        currentDrag.hoverCellIndex !== undefined
      ) {
        moveToolInToolbar(info.tool.id, currentDrag.hoverCellIndex);
      } else if (currentDrag.hoverToolbox && info.tool.id !== 'configureToolbar') {
        removeToolFromToolbar(info.tool.id);
      }
    }

    toolDragStartRef.current = null;
    setDragState(null);
  };

  return (
    <header
      className={`toolbar toolbar--${orientation} toolbar--${activeSide} ${
        isOpen ? 'toolbar--open' : 'toolbar--closed'
      }`}
      style={isConfiguring ? { zIndex: nextZIndex + 3 } : undefined}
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
          {Array.from({ length: TOOLBAR_TOTAL_CELLS }, (_, index) => {
            const item = items.find((i) => i.cellIndex === index);
            const ButtonComponent = item
              ? TOOLBAR_BUTTON_COMPONENTS[item.toolId]
              : null;
            const toolMeta = item ? TOOL_METADATA[item.toolId] : null;
            const isDropTarget =
              isConfiguring &&
              dragState &&
              dragState.hoverCellIndex === index &&
              (dragState.sourceToolbar || dragState.sourceGroupId === null);

            return (
              <div
                key={index}
                className="toolbar__cell"
                data-drop-cell={index}
                data-drop-toolbar="true"
                style={
                  isDropTarget
                    ? {
                        outline: '2px dashed var(--accent-color, #4dabf7)',
                        outlineOffset: '-2px',
                        borderRadius: '6px',
                      }
                    : undefined
                }
              >
                {ButtonComponent &&
                  (isConfiguring && toolMeta ? (
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        cursor: 'grab',
                      }}
                      onPointerDown={(e) => handleToolPointerDown(e, toolMeta)}
                      onPointerMove={handleToolPointerMove}
                      onPointerUp={handleToolPointerUp}
                    >
                      <div style={{ pointerEvents: 'none', width: '100%', height: '100%' }}>
                        <ButtonComponent />
                      </div>
                    </div>
                  ) : (
                    <ButtonComponent />
                  ))}
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        className="toolbar__toggle-button"
        onClick={appController.toggleToolbarOpen}
        disabled={isConfiguring}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Collapse toolbar' : 'Expand toolbar'}
      >
        {toggleArrow}
      </button>
    </header>
  );
}
