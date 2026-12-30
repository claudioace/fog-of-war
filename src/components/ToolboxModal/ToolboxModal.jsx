import { useRef, useState } from 'react';
import { useToolGroupsStore } from '../../store/useToolGroupsStore';
import { TOOL_REGISTRY } from '../../utils/toolRegistry';
import './ToolboxModal.css';

export default function ToolboxModal({ groupId }) {
  const nextZIndex = useToolGroupsStore((state) => state.nextZIndex);
  const groups = useToolGroupsStore((state) => state.groups);
  const dragState = useToolGroupsStore((state) => state.dragState);
  const setDragState = useToolGroupsStore((state) => state.setDragState);
  const addToolToGroup = useToolGroupsStore((state) => state.addToolToGroup);

  const [position, setPosition] = useState(() => ({
    x: Math.max(20, Math.min(540, window.innerWidth - 310)),
    y: 80,
  }));
  const [isDragging, setIsDragging] = useState(false);

  const modalRef = useRef(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const toolDragStartRef = useRef(null);

  if (!groupId) return null;

  const group = groups.find((g) => g.id === groupId);
  if (!group) return null;

  const items = group.items || [];
  const usedToolIds = new Set(items.map((item) => item.toolId));
  const availableTools = TOOL_REGISTRY.filter((t) => !usedToolIds.has(t.id));
  const hasSpace = items.length < group.rows * group.cols - 1;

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
    if (!isDragging || !modalRef.current) return;
    const rect = modalRef.current.getBoundingClientRect();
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
  };

  const handleToolPointerDown = (event, tool) => {
    if (!hasSpace) return;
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
      if (cellEl && cellEl.dataset.dropGroup === groupId) {
        const idx = Number(cellEl.dataset.dropCell);
        const maxToolCells = group.rows * group.cols - 1;
        const isOccupied = items.some((i) => i.cellIndex === idx);
        if (idx >= 0 && idx < maxToolCells && !isOccupied) {
          hoverCellIndex = idx;
        }
      }

      setDragState({
        tool: info.tool,
        sourceGroupId: null,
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
    if (!info.moved && hasSpace) {
      addToolToGroup(groupId, info.tool.id);
    } else if (info.moved && currentDrag?.hoverCellIndex !== null && currentDrag?.hoverCellIndex !== undefined) {
      addToolToGroup(groupId, info.tool.id, currentDrag.hoverCellIndex);
    }

    toolDragStartRef.current = null;
    setDragState(null);
  };

  return (
    <>
      <section
        ref={modalRef}
        className="toolbox-modal"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          zIndex: nextZIndex + 10,
        }}
        role="dialog"
        aria-label="Caja de herramientas"
      >
        <header
          className={`ui-modal-header ${
            isDragging ? 'ui-modal-header--dragging' : ''
          }`}
          onPointerDown={handleHeaderPointerDown}
          onPointerMove={handleHeaderPointerMove}
          onPointerUp={handleHeaderPointerUp}
          onPointerCancel={handleHeaderPointerUp}
        >
          <h2 className="ui-modal-title">Caja de herramientas</h2>
          <button
            type="button"
            className="ui-icon-btn"
            onClick={() => useToolGroupsStore.getState().closeGroupConfig()}
            aria-label="Cerrar caja de herramientas"
            title="Cerrar"
          >
            ✕
          </button>
        </header>
        <div
          className={`toolbox-modal__body ${
            dragState?.hoverToolbox ? 'toolbox-modal__body--drop-hover' : ''
          }`}
          data-drop-toolbox="true"
        >
          <div className="toolbox-modal__list">
            {availableTools.map((tool) => (
              <div
                key={tool.id}
                className={`toolbox-modal__item ${
                  !hasSpace ? 'toolbox-modal__item--disabled' : ''
                }`}
                onPointerDown={(e) => handleToolPointerDown(e, tool)}
                onPointerMove={handleToolPointerMove}
                onPointerUp={handleToolPointerUp}
                onPointerCancel={handleToolPointerUp}
                role="button"
                tabIndex={hasSpace ? 0 : -1}
                aria-disabled={!hasSpace}
              >
                <span className="material-symbols-outlined toolbox-modal__item-icon">
                  {tool.icon}
                </span>
                <span className="toolbox-modal__item-label">{tool.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {dragState && (
        <div
          className="toolbox-modal__drag-ghost"
          style={{
            left: `${dragState.x - 30}px`,
            top: `${dragState.y - 30}px`,
            zIndex: nextZIndex + 30,
          }}
          aria-hidden="true"
        >
          <span className="material-symbols-outlined">
            {dragState.tool.icon}
          </span>
        </div>
      )}
    </>
  );
}
