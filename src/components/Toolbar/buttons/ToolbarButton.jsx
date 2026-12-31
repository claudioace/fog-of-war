import { useHotkeysStore } from '../../../store/useHotkeysStore';
import { TOOL_METADATA } from '../../../utils/toolMetadata';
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
  const resolvedLabel = label ?? (toolId ? TOOL_METADATA[toolId]?.label : '');
  const defaultIcon = toolId ? TOOL_METADATA[toolId]?.icon : null;
  const badgeIcon = toolId ? TOOL_METADATA[toolId]?.badgeIcon : null;

  return (
    <button
      type="button"
      className={`toolbar-button ${isActive ? 'toolbar-button--active' : ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={isActive}
      title={resolvedLabel}
      aria-label={resolvedLabel}
    >
      <span className="toolbar-button__label">{resolvedLabel}</span>
      {children ?? (
        defaultIcon && (
          <span className="toolbar-button__icon-wrap">
            <span className="material-symbols-outlined toolbar-button__icon">
              {defaultIcon}
            </span>
            {badgeIcon && (
              <span className="material-symbols-outlined toolbar-button__badge-icon">
                {badgeIcon}
              </span>
            )}
          </span>
        )
      )}
      {hotkey && <kbd className="toolbar-button__hotkey">{hotkey}</kbd>}
    </button>
  );
}
