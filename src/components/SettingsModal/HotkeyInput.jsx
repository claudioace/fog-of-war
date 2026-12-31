import {
  formatHotkeyDisplay,
  parseKeyboardEventToHotkey,
  useHotkeysStore,
} from '../../store/useHotkeysStore';
import { TOOL_METADATA } from '../../utils/toolMetadata';

export default function HotkeyInput({ toolId, label }) {
  const hotkeys = useHotkeysStore((state) => state.hotkeys);
  const setHotkey = useHotkeysStore((state) => state.setHotkey);
  const clearHotkey = useHotkeysStore((state) => state.clearHotkey);

  const currentCombo = hotkeys[toolId] || null;

  const handleKeyDown = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (event.key === 'Backspace' || event.key === 'Delete') {
      clearHotkey(toolId);
      return;
    }

    const combo = parseKeyboardEventToHotkey(event);
    if (!combo) return;

    const existingToolId = Object.keys(hotkeys).find(
      (id) => id !== toolId && hotkeys[id] === combo
    );

    if (existingToolId) {
      const existingLabel =
        TOOL_METADATA[existingToolId]?.label || existingToolId;
      const confirmed = window.confirm(
        `Esta combinación ya está siendo usada por "${existingLabel}". ¿Sobreescribir?`
      );
      if (!confirmed) return;
      clearHotkey(existingToolId);
    }

    setHotkey(toolId, combo);
  };

  return (
    <label className="settings-module__field">
      <span className="settings-module__label">{label}</span>
      <input
        type="text"
        className="ui-input"
        readOnly
        value={formatHotkeyDisplay(currentCombo)}
        placeholder="Presiona una tecla o combinación"
        onKeyDown={handleKeyDown}
        data-hotkey-input="true"
      />
    </label>
  );
}
