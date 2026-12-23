import { useRef } from 'react';
import { appController } from '../../../controllers/appController';
import './ToolbarButton.css';

export default function LoadSessionButton() {
  const fileInputRef = useRef(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      appController.loadSession(file);
    }
    event.target.value = '';
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".fow,.json,application/json"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      <button
        type="button"
        className="toolbar-button"
        onClick={handleClick}
        title="Load session (.fow)"
        aria-label="Load session"
      >
        <span className="material-symbols-outlined toolbar-button__icon">
          folder_open
        </span>
      </button>
    </>
  );
}
