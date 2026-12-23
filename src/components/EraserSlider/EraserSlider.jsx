import { appController } from '../../controllers/appController';
import { useToolbarStore } from '../../store/useToolbarStore';
import { useVisorStore } from '../../store/useVisorStore';
import './EraserSlider.css';

export default function EraserSlider() {
  const activeTool = useVisorStore((state) => state.activeTool);
  const eraserSizePercent = useVisorStore((state) => state.eraserSizePercent);
  const brushSizePercent = useVisorStore((state) => state.brushSizePercent);

  const isOpen = useToolbarStore((state) => state.isOpen);
  const orientation = useToolbarStore((state) => state.orientation);
  const horizontalSide = useToolbarStore((state) => state.horizontalSide);

  const isEraser = activeTool === 'eraser';
  const isBrush = activeTool === 'brush';

  if (!isEraser && !isBrush) return null;

  const sizePercent = isBrush ? brushSizePercent : eraserSizePercent;
  const handleChange = (event) => {
    const value = Number(event.target.value);
    if (isBrush) {
      appController.setBrushSizePercent(value);
    } else {
      appController.setEraserSizePercent(value);
    }
  };

  const isTopToolbarOpen =
    isOpen && orientation === 'horizontal' && horizontalSide === 'top';

  return (
    <div
      className={`eraser-slider ${
        isTopToolbarOpen ? 'eraser-slider--below-toolbar' : ''
      }`}
      role="region"
      aria-label={isBrush ? 'Brush size' : 'Eraser size'}
    >
      <span className="eraser-slider__dot eraser-slider__dot--small" aria-hidden="true" />
      <input
        type="range"
        min="1"
        max="25"
        step="0.5"
        value={sizePercent}
        onChange={handleChange}
        className="eraser-slider__input"
        aria-label={
          isBrush ? 'Brush diameter percentage' : 'Eraser diameter percentage'
        }
      />
      <span className="eraser-slider__dot eraser-slider__dot--large" aria-hidden="true" />
    </div>
  );
}
