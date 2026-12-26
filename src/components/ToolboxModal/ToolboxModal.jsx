import { useRef, useState } from 'react';
import { appController } from '../../controllers/appController';
import { useToolGroupsStore } from '../../store/useToolGroupsStore';
import './ToolboxModal.css';

export default function ToolboxModal({ groupId }) {
  const nextZIndex = useToolGroupsStore((state) => state.nextZIndex);
  const [position, setPosition] = useState(() => ({
    x: Math.max(20, Math.min(540, window.innerWidth - 310)),
    y: 80,
  }));
  const [isDragging, setIsDragging] = useState(false);

  const modalRef = useRef(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });

  if (!groupId) return null;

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

  return (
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
        className={`toolbox-modal__header ${
          isDragging ? 'toolbox-modal__header--dragging' : ''
        }`}
        onPointerDown={handleHeaderPointerDown}
        onPointerMove={handleHeaderPointerMove}
        onPointerUp={handleHeaderPointerUp}
        onPointerCancel={handleHeaderPointerUp}
      >
        <h2 className="toolbox-modal__title">Caja de herramientas</h2>
        <button
          type="button"
          className="toolbox-modal__close"
          onClick={() => useToolGroupsStore.getState().closeGroupConfig()}
          aria-label="Cerrar caja de herramientas"
          title="Cerrar"
        >
          ✕
        </button>
      </header>
      <div className="toolbox-modal__body">
        <p className="toolbox-modal__placeholder">
          Biblioteca de herramientas lista para configurar.
        </p>
      </div>
    </section>
  );
}
