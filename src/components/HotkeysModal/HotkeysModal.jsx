import { appController } from '../../controllers/appController';
import { useHotkeysStore } from '../../store/useHotkeysStore';
import { TOOL_METADATA } from '../../utils/toolMetadata';
import HotkeyInput from '../SettingsModal/HotkeyInput';
import './HotkeysModal.css';

const WHEEL_TOOLS = new Set(['zoom', 'eraser', 'brush']);

const WHEEL_OPTIONS = [
  { id: 'wheel', label: 'Solo rueda' },
  { id: 'Ctrl+wheel', label: 'Ctrl + rueda' },
  { id: 'Alt+wheel', label: 'Alt + rueda' },
  { id: 'Shift+wheel', label: 'Shift + rueda' },
];

export default function HotkeysModal() {
  const isOpen = useHotkeysStore((state) => state.isModalOpen);
  const wheelHotkeys = useHotkeysStore((state) => state.wheelHotkeys);
  const setWheelHotkey = useHotkeysStore((state) => state.setWheelHotkey);

  if (!isOpen) return null;

  const tools = Object.values(TOOL_METADATA);

  const handleToggleWheelSwitch = (toolId) => {
    const current = wheelHotkeys[toolId];
    if (current) {
      setWheelHotkey(toolId, null);
    } else {
      // Activate default first available or 'wheel' with conflict check
      handleSelectWheelOption(toolId, 'wheel');
    }
  };

  const handleSelectWheelOption = (toolId, optionId) => {
    const current = wheelHotkeys[toolId];
    if (current === optionId) {
      setWheelHotkey(toolId, null);
      return;
    }

    const existingToolId = Object.keys(wheelHotkeys).find(
      (id) => id !== toolId && wheelHotkeys[id] === optionId
    );

    if (existingToolId) {
      const existingLabel =
        TOOL_METADATA[existingToolId]?.label || existingToolId;
      const confirmed = window.confirm(
        `Esta combinación ya está siendo usada por "${existingLabel}". ¿Sobreescribir?`
      );
      if (!confirmed) return;
      setWheelHotkey(existingToolId, null);
    }

    setWheelHotkey(toolId, optionId);
  };

  return (
    <div
      className="hotkeys-modal__backdrop"
      onClick={appController.closeHotkeysModal}
      role="presentation"
    >
      <section
        className="hotkeys-modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Configuración de Hotkeys"
      >
        <header className="ui-modal-header">
          <h2 className="ui-modal-title">Hotkeys</h2>
          <button
            type="button"
            className="ui-icon-btn"
            onClick={appController.closeHotkeysModal}
            aria-label="Cerrar"
            title="Cerrar"
          >
            ✕
          </button>
        </header>

        <div className="hotkeys-modal__list">
          {tools.map((tool) => {
            const hasWheel = WHEEL_TOOLS.has(tool.id);
            const activeWheel = wheelHotkeys[tool.id];

            return (
              <div key={tool.id} className="hotkeys-modal__card">
                <div className="hotkeys-modal__card-header">
                  <span className="material-symbols-outlined hotkeys-modal__icon">
                    {tool.icon}
                  </span>
                  <span className="hotkeys-modal__name">{tool.label}</span>
                </div>

                <HotkeyInput toolId={tool.id} label="Atajo de teclado" />

                {hasWheel && (
                  <div className="hotkeys-modal__wheel-section">
                    <div className="hotkeys-modal__wheel-header">
                      <span className="hotkeys-modal__wheel-label">
                        Control con rueda del mouse
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={Boolean(activeWheel)}
                        className={`hotkeys-modal__switch ${
                          activeWheel ? 'hotkeys-modal__switch--on' : ''
                        }`}
                        onClick={() => handleToggleWheelSwitch(tool.id)}
                      >
                        <span className="hotkeys-modal__switch-thumb" />
                      </button>
                    </div>

                    {activeWheel && (
                      <div className="hotkeys-modal__wheel-options">
                        {WHEEL_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            className={`hotkeys-modal__wheel-btn ${
                              activeWheel === opt.id
                                ? 'hotkeys-modal__wheel-btn--active'
                                : ''
                            }`}
                            onClick={() =>
                              handleSelectWheelOption(tool.id, opt.id)
                            }
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
