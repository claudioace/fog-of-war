import { useRef } from 'react';
import { appController } from '../../../controllers/appController';
import './ToolbarButton.css';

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
      <button
        type="button"
        className="toolbar-button"
        onClick={handleClick}
        title="Load map image"
        aria-label="Load map image"
      >
        <span className="material-symbols-outlined toolbar-button__icon">
          add_photo_alternate
        </span>
      </button>
    </>
  );
}
