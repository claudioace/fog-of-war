import './SettingsModal.css';

export default function SettingsModal({
  isOpen,
  onClose,
  title = 'Configuración',
  children,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="settings-modal__backdrop"
      onClick={onClose}
      role="presentation"
    >
      <section
        className="settings-modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header className="settings-modal__header">
          <h2 className="settings-modal__title">{title}</h2>
        </header>
        <div className="settings-modal__body">{children}</div>
      </section>
    </div>
  );
}
