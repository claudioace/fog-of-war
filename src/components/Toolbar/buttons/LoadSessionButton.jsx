import { useRef } from 'react';
import { appController } from '../../../controllers/appController';
import ToolbarButton from './ToolbarButton';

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
      <ToolbarButton
        toolId="loadSession"
        label="Cargar"
        onClick={handleClick}
      >
        <span className="material-symbols-outlined toolbar-button__icon">
          folder_open
        </span>
      </ToolbarButton>
    </>
  );
}
