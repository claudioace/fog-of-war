import { appController } from '../../controllers/appController';
import { useFogStore } from '../../store/useFogStore';
import './SettingsModal.css';

export default function SettingsModal({ children }) {
  const isOpen = useFogStore((state) => state.isSettingsOpen);

  if (!isOpen) return null;

  return (
    <div
      className="settings-modal__backdrop"
      onClick={appController.closeSettingsModal}
      role="presentation"
    >
      <section
        className="settings-modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Fog and Ping Settings"
      >
        <header className="settings-modal__header">
          <h2 className="settings-modal__title">Configuración</h2>
        </header>
        <div className="settings-modal__body">{children}</div>
      </section>
    </div>
  );
}
