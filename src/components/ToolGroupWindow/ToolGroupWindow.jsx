import { useRef, useState } from 'react';
import { appController } from '../../controllers/appController';
import { useToolGroupsStore } from '../../store/useToolGroupsStore';
import './ToolGroupWindow.css';

export default function ToolGroupWindow({ group, index }) {
  const configuringGroupId = useToolGroupsStore(
    (state) => state.configuringGroupId
  );
  const nextZIndex = useToolGroupsStore((state) => state.nextZIndex);
  const isConfiguring = configuringGroupId === group.id;

  const [position, setPosition] = useState(() => ({
    x: 240 + index * 24,
    y: 90 + index * 24,
  }));
  const [isDragging, setIsDragging] = useState(false);

  const windowRef = useRef(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });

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
          onClick={() => appController.toggleToolGroupActive(group.id)}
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
          return (
            <div key={cellIndex} className="tool-group-window__cell">
              {isConfigCell && (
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
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
