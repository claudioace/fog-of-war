import { useRef } from 'react';
import { appController } from '../../../controllers/appController';
import ToolbarButton from './ToolbarButton';

export default function LoadImageButton() {
  const fileInputRef = useRef(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    appController.loadMapImage(file);
    event.target.value = '';
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      <ToolbarButton
        toolId="loadMap"
        label="Cargar mapa"
        onClick={handleClick}
      >
        <span className="material-symbols-outlined toolbar-button__icon">
          add_photo_alternate
        </span>
      </ToolbarButton>
    </>
  );
}
