import { useEffect, useRef, useState } from 'react';
import { appController } from '../../controllers/appController';
import {
  MAX_TOOL_GROUPS,
  useToolGroupsStore,
} from '../../store/useToolGroupsStore';
import './ToolGroupsModal.css';

export default function ToolGroupsModal() {
  const isModalOpen = useToolGroupsStore((state) => state.isModalOpen);
  const groups = useToolGroupsStore((state) => state.groups);
  const selectedGroupId = useToolGroupsStore((state) => state.selectedGroupId);

  const [name, setName] = useState('');
  const [rows, setRows] = useState(2);
  const [cols, setCols] = useState(3);
  const [position, setPosition] = useState({ x: 80, y: 80 });
  const [isDragging, setIsDragging] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const modalRef = useRef(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (isModalOpen) {
      setIsCollapsed(false);
    }
  }, [isModalOpen]);

  if (!isModalOpen) return null;

  const isMaxReached = groups.length >= MAX_TOOL_GROUPS;
  const selectedGroup = groups.find((g) => g.id === selectedGroupId) || null;

  const handleHeaderPointerDown = (event) => {
    if (event.target.closest('button, select')) return;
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
    const nextX = Math.min(
      Math.max(0, event.clientX - dragOffsetRef.current.x),
      maxX
    );
    const nextY = Math.min(
      Math.max(0, event.clientY - dragOffsetRef.current.y),
      maxY
    );
    setPosition({ x: nextX, y: nextY });
  };

  const handleHeaderPointerUp = (event) => {
    if (!isDragging) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setIsDragging(false);
  };

  const handleCreate = (event) => {
    event.preventDefault();
    if (!name.trim() || isMaxReached) return;
    appController.createToolGroup({ name, rows, cols });
    setName('');
  };

  return (
    <section
      ref={modalRef}
      className={`tool-groups-modal ${
        isCollapsed ? 'tool-groups-modal--collapsed' : ''
      }`}
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
      role="dialog"
      aria-label="Grupo de herramientas"
    >
      <header
        className={`tool-groups-modal__header ${
          isDragging ? 'tool-groups-modal__header--dragging' : ''
        }`}
        onPointerDown={handleHeaderPointerDown}
        onPointerMove={handleHeaderPointerMove}
        onPointerUp={handleHeaderPointerUp}
        onPointerCancel={handleHeaderPointerUp}
      >
        {isCollapsed ? (
          <>
            <span
              className="tool-groups-modal__grip"
              aria-hidden="true"
              title="Arrastrar ventana"
            />
            <select
              className="tool-groups-modal__select"
              value={selectedGroupId || ''}
              onChange={(event) => {
                const id = event.target.value;
                if (id) appController.toggleToolGroupActive(id);
              }}
              aria-label="Seleccionar grupo"
            >
              <option value="" disabled>
                {groups.length === 0 ? 'Sin grupos' : 'Seleccionar grupo...'}
              </option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.isActive ? '✓ ' : ''}
                  {group.name}
                </option>
              ))}
            </select>
          </>
        ) : (
          <h2 className="tool-groups-modal__title">Grupos de herramientas</h2>
        )}

        <div className="tool-groups-modal__header-actions">
          <button
            type="button"
            className="tool-groups-modal__icon-btn"
            onClick={() => setIsCollapsed((prev) => !prev)}
            aria-label={isCollapsed ? 'Expandir' : 'Contraer'}
            title={isCollapsed ? 'Expandir' : 'Contraer'}
          >
            {isCollapsed ? '▼' : '▲'}
          </button>
          <button
            type="button"
            className="tool-groups-modal__icon-btn"
            onClick={appController.closeToolGroupsModal}
            aria-label="Cerrar"
            title="Cerrar"
          >
            ✕
          </button>
        </div>
      </header>

      {!isCollapsed && (
        <div className="tool-groups-modal__content">
        <form className="tool-groups-modal__form" onSubmit={handleCreate}>
          <h3 className="tool-groups-modal__subtitle">Nuevo grupo</h3>

          <label className="tool-groups-modal__field">
            <span>Nombre del grupo</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ej. Combate"
              maxLength={24}
              required
            />
          </label>

          <div className="tool-groups-modal__grid-inputs">
            <label className="tool-groups-modal__field">
              <span>Filas</span>
              <input
                type="number"
                min="1"
                max="6"
                value={rows}
                onChange={(event) => setRows(Number(event.target.value))}
              />
            </label>
            <label className="tool-groups-modal__field">
              <span>Columnas</span>
              <input
                type="number"
                min="1"
                max="6"
                value={cols}
                onChange={(event) => setCols(Number(event.target.value))}
              />
            </label>
          </div>

          <p className="tool-groups-modal__warning">
            Nota: Una casilla del grupo siempre quedará reservada para el botón
            de configuración del grupo.
          </p>

          <button
            type="submit"
            className="tool-groups-modal__btn tool-groups-modal__btn--primary"
            disabled={isMaxReached || !name.trim()}
          >
            {isMaxReached ? 'Límite de 10 grupos' : 'Crear grupo'}
          </button>

          <button
            type="button"
            className="tool-groups-modal__btn tool-groups-modal__btn--danger"
            disabled={!selectedGroup}
            onClick={() =>
              selectedGroup && appController.deleteToolGroup(selectedGroup.id)
            }
          >
            Eliminar grupo seleccionado
          </button>
        </form>

        <div className="tool-groups-modal__list-panel">
          <h3 className="tool-groups-modal__subtitle">
            Grupos ({groups.length}/{MAX_TOOL_GROUPS})
          </h3>
          {groups.length === 0 ? (
            <p className="tool-groups-modal__empty">
              No hay grupos creados aún.
            </p>
          ) : (
            <ul className="tool-groups-modal__list">
              {groups.map((group) => (
                <li key={group.id}>
                  <button
                    type="button"
                    className={`tool-groups-modal__item ${
                      group.isActive ? 'tool-groups-modal__item--active' : ''
                    } ${
                      group.id === selectedGroupId
                        ? 'tool-groups-modal__item--selected'
                        : ''
                    }`}
                    onClick={() => appController.toggleToolGroupActive(group.id)}
                  >
                    <span className="material-symbols-outlined tool-groups-modal__check">
                      {group.isActive ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                    <span className="tool-groups-modal__item-name">
                      {group.name}
                    </span>
                    <span className="tool-groups-modal__item-size">
                      {group.rows}×{group.cols}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      )}
    </section>
  );
}
