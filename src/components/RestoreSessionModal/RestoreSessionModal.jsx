import { useRef, useState } from 'react';
import { appController } from '../../controllers/appController';
import { useVisorStore } from '../../store/useVisorStore';
import './RestoreSessionModal.css';

export default function RestoreSessionModal() {
  const pendingSessionMap = useVisorStore((state) => state.pendingSessionMap);
  const setPendingSessionMap = useVisorStore((state) => state.setPendingSessionMap);
  const fileInputRef = useRef(null);
  const [mismatchCandidate, setMismatchCandidate] = useState(null);

  if (!pendingSessionMap) return null;

  const { imageName, dimensions, thumbnailDataUrl, restoredItems = [] } =
    pendingSessionMap;

  const handleClose = () => {
    if (mismatchCandidate?.objectUrl) {
      URL.revokeObjectURL(mismatchCandidate.objectUrl);
    }
    setMismatchCandidate(null);
    setPendingSessionMap(null);
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const measured = await appController.measureImageFile(file);
      const hasExpectedSize =
        dimensions && dimensions.width > 0 && dimensions.height > 0;
      const sizeMatches =
        !hasExpectedSize ||
        (measured.dimensions.width === dimensions.width &&
          measured.dimensions.height === dimensions.height);

      if (sizeMatches) {
        appController.applyMeasuredImage(measured);
        setMismatchCandidate(null);
        setPendingSessionMap(null);
      } else {
        if (mismatchCandidate?.objectUrl) {
          URL.revokeObjectURL(mismatchCandidate.objectUrl);
        }
        setMismatchCandidate(measured);
      }
    } catch {
      window.alert('No se pudo cargar la imagen seleccionada.');
    }
  };

  const handleContinueAnyway = () => {
    if (!mismatchCandidate) return;
    appController.applyMeasuredImage(mismatchCandidate);
    setMismatchCandidate(null);
    setPendingSessionMap(null);
  };

  const handleChooseAnother = () => {
    if (mismatchCandidate?.objectUrl) {
      URL.revokeObjectURL(mismatchCandidate.objectUrl);
    }
    setMismatchCandidate(null);
    fileInputRef.current?.click();
  };

  return (
    <div className="restore-session-backdrop" role="dialog" aria-modal="true">
      <div className="restore-session-modal">
        <div className="restore-session-header">
          <h2>Sesión restaurada</h2>
          <button
            type="button"
            className="restore-session-close"
            onClick={handleClose}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <div className="restore-session-body">
          {restoredItems.length > 0 && (
            <div className="restore-session-restored">
              <p>Se restauró:</p>
              <ul>
                {restoredItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="restore-session-notice">
            La imagen del mapa no se guarda en el archivo <code>.fow</code>.
            Debes cargarla nuevamente para visualizarla.
          </p>

          <div className="restore-session-map-card">
            {thumbnailDataUrl ? (
              <img
                src={thumbnailDataUrl}
                alt={imageName || 'Miniatura del mapa'}
                className="restore-session-thumb"
              />
            ) : (
              <div className="restore-session-thumb-placeholder">
                Sin miniatura
              </div>
            )}
            <div className="restore-session-meta">
              <div>
                <strong>Archivo:</strong> {imageName || 'Desconocido'}
              </div>
              <div>
                <strong>Tamaño:</strong>{' '}
                {dimensions?.width && dimensions?.height
                  ? `${dimensions.width} × ${dimensions.height} px`
                  : 'Desconocido'}
              </div>
            </div>
          </div>

          {mismatchCandidate && (
            <div className="restore-session-warning">
              <p>
                <strong>Advertencia de tamaño:</strong> la imagen seleccionada
                mide{' '}
                <code>
                  {mismatchCandidate.dimensions.width} ×{' '}
                  {mismatchCandidate.dimensions.height} px
                </code>
                , pero la sesión esperaba{' '}
                <code>
                  {dimensions.width} × {dimensions.height} px
                </code>
                . La máscara de niebla podría no alinearse exactamente.
              </p>
              <div className="restore-session-warning-actions">
                <button
                  type="button"
                  className="restore-session-btn-secondary"
                  onClick={handleChooseAnother}
                >
                  Elegir otra
                </button>
                <button
                  type="button"
                  className="restore-session-btn-primary"
                  onClick={handleContinueAnyway}
                >
                  Continuar de todas formas
                </button>
              </div>
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        {!mismatchCandidate && (
          <div className="restore-session-footer">
            <button
              type="button"
              className="restore-session-btn-secondary"
              onClick={handleClose}
            >
              Más tarde
            </button>
            <button
              type="button"
              className="restore-session-btn-primary"
              onClick={() => fileInputRef.current?.click()}
            >
              Cargar imagen
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
