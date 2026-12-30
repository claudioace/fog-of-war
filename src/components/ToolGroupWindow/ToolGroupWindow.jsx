import { useRef, useState } from 'react';
import { appController } from '../../controllers/appController';
import { useToolbarStore } from '../../store/useToolbarStore';
import { useToolGroupsStore } from '../../store/useToolGroupsStore';
import { useVisorStore } from '../../store/useVisorStore';
import { TOOL_MAP } from '../../utils/toolRegistry';
import './ToolGroupWindow.css';

export default function ToolGroupWindow({ group, index }) {
  const orientation = useToolbarStore((state) => state.orientation);
  const hasMap = useVisorStore((state) => Boolean(state.imageUrl));
  const configuringGroupId = useToolGroupsStore(
    (state) => state.configuringGroupId
  );
  const nextZIndex = useToolGroupsStore((state) => state.nextZIndex);
  const dragState = useToolGroupsStore((state) => state.dragState);
  const setDragState = useToolGroupsStore((state) => state.setDragState);
  const moveToolInGroup = useToolGroupsStore((state) => state.moveToolInGroup);
  const removeToolFromGroup = useToolGroupsStore(
    (state) => state.removeToolFromGroup
  );
  const updateGroupPosition = useToolGroupsStore(
    (state) => state.updateGroupPosition
  );
  const isConfiguring = configuringGroupId === group.id;

  const [position, setPosition] = useState(
    () =>
      group.position || {
        x: 240 + index * 24,
        y: 90 + index * 24,
      }
  );
  const [isDragging, setIsDragging] = useState(false);

  const windowRef = useRef(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const toolDragStartRef = useRef(null);

  const handleHeaderPointerDown = (event) => {
    if (event.target.closest('button')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    dragOffsetRef.current = {
      x: event.clientX - position.x,
      y: event.clientY - position.y,
    };
  };

  const handleHeaderPointerMove = (event) => {
    if (!isDragging || !windowRef.current) return;
    const rect = windowRef.current.getBoundingClientRect();
    const maxX = Math.max(0, window.innerWidth - rect.width);
    const maxY = Math.max(0, window.innerHeight - rect.height);
    setPosition({
      x: Math.min(Math.max(0, event.clientX - dragOffsetRef.current.x), maxX),
      y: Math.min(Math.max(0, event.clientY - dragOffsetRef.current.y), maxY),
    });
  };

  const handleHeaderPointerUp = (event) => {
    if (!isDragging) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setIsDragging(false);
    updateGroupPosition(group.id, position);
  };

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
      if (cellEl && cellEl.dataset.dropGroup === group.id) {
        const idx = Number(cellEl.dataset.dropCell);
        const maxToolCells = group.rows * group.cols - 1;
        const isOccupied = (group.items || []).some((i) => i.cellIndex === idx);
        if (idx >= 0 && idx < maxToolCells && !isOccupied) {
          hoverCellIndex = idx;
        }
      }

      setDragState({
        tool: info.tool,
        sourceGroupId: group.id,
        x: event.clientX,
        y: event.clientY,
        hoverCellIndex,
        hoverToolbox: Boolean(toolboxEl) && hoverCellIndex === null,
      });
    }
  };

  const handleToolPointerUp = (event) => {
    const info = toolDragStartRef.current;
    if (!info) return;
    event.currentTarget.releasePointerCapture(event.pointerId);

    const currentDrag = useToolGroupsStore.getState().dragState;
    if (info.moved && currentDrag) {
      if (
        currentDrag.hoverCellIndex !== null &&
        currentDrag.hoverCellIndex !== undefined
      ) {
        moveToolInGroup(group.id, info.tool.id, currentDrag.hoverCellIndex);
      } else if (currentDrag.hoverToolbox) {
        removeToolFromGroup(group.id, info.tool.id);
      }
    }

    toolDragStartRef.current = null;
    setDragState(null);
  };

  const totalCells = group.rows * group.cols;

  return (
    <section
      ref={windowRef}
      className="tool-group-window"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: isConfiguring ? nextZIndex + 5 : group.zIndex ?? 260,
      }}
      onPointerDown={() => useToolGroupsStore.getState().bringGroupToFront(group.id)}
      role="dialog"
      aria-label={group.name}
    >
      <header
        className={`tool-group-window__header ${
          isDragging ? 'tool-group-window__header--dragging' : ''
        }`}
        onPointerDown={handleHeaderPointerDown}
        onPointerMove={handleHeaderPointerMove}
        onPointerUp={handleHeaderPointerUp}
        onPointerCancel={handleHeaderPointerUp}
      >
        <h3 className="tool-group-window__title">{group.name}</h3>
        <button
          type="button"
          className="tool-group-window__close"
          disabled={isConfiguring}
          onClick={() =>
            !isConfiguring && appController.toggleToolGroupActive(group.id)
          }
          aria-label={`Cerrar ${group.name}`}
          title="Cerrar"
        >
          ✕
        </button>
      </header>

      <div
        className="tool-group-window__grid"
        style={{
          gridTemplateColumns: `repeat(${group.cols}, 60px)`,
          gridTemplateRows: `repeat(${group.rows}, 60px)`,
        }}
      >
        {Array.from({ length: totalCells }, (_, cellIndex) => {
          const isConfigCell = cellIndex === totalCells - 1;
          const assignedItem = (group.items || []).find(
            (item) => item.cellIndex === cellIndex
          );
          const tool = assignedItem ? TOOL_MAP[assignedItem.toolId] : null;

          const isDropTarget =
            isConfiguring && dragState?.hoverCellIndex === cellIndex;

          return (
            <div
              key={cellIndex}
              className={`tool-group-window__cell ${
                isDropTarget ? 'tool-group-window__cell--drop-hover' : ''
              }`}
              data-drop-cell={cellIndex}
              data-drop-group={group.id}
            >
              {isConfigCell ? (
                <button
                  type="button"
                  className={`tool-group-window__config-btn ${
                    isConfiguring ? 'tool-group-window__config-btn--active' : ''
                  }`}
                  onClick={() =>
                    useToolGroupsStore.getState().toggleGroupConfig(group.id)
                  }
                  aria-pressed={isConfiguring}
                  title="Configuración de grupo"
                  aria-label="Configuración de grupo"
                >
                  <span className="material-symbols-outlined">settings</span>
                </button>
              ) : (
                tool && (
                  <button
                    type="button"
                    className={`toolbar-button ${
                      isConfiguring ? 'tool-group-window__tool-btn--draggable' : ''
                    }`}
                    disabled={isConfiguring || (Boolean(tool.requiresMap) && !hasMap)}
                    onPointerDown={(e) => handleToolPointerDown(e, tool)}
                    onPointerMove={handleToolPointerMove}
                    onPointerUp={handleToolPointerUp}
                    onPointerCancel={handleToolPointerUp}
                    onClick={() =>
                      !isConfiguring &&
                      (!tool.requiresMap || hasMap) &&
                      tool.action()
                    }
                    title={tool.label}
                    aria-label={tool.label}
                  >
                    {tool.id === 'flipToolbarSide' ? (
                      <svg
                        className={`toolbar-button__icon ${
                          orientation === 'horizontal'
                            ? 'toolbar-button__icon--rotated-90'
                            : ''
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
                    ) : (
                      <span
                        className={`material-symbols-outlined toolbar-button__icon ${
                          tool.id === 'rotateToolbar' &&
                          orientation === 'vertical'
                            ? 'toolbar-button__icon--rotated-90'
                            : ''
                        }`}
                      >
                        {tool.icon}
                      </span>
                    )}
                  </button>
                )
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
