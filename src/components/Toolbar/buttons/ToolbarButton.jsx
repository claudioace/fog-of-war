import { useHotkeysStore } from '../../../store/useHotkeysStore';
import './ToolbarButton.css';

export default function ToolbarButton({
  toolId,
  label,
  isActive = false,
  disabled = false,
  onClick,
  children,
}) {
  const hotkey = useHotkeysStore((state) =>
    toolId ? state.hotkeys[toolId] : null
  );

  return (
    <button
      type="button"
      className={`toolbar-button ${isActive ? 'toolbar-button--active' : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={isActive}
      title={label}
      aria-label={label}
    >
      <span className="toolbar-button__label">{label}</span>
      {children}
      {hotkey && <kbd className="toolbar-button__hotkey">{hotkey}</kbd>}
    </button>
  );
}
