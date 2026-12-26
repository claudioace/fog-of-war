import { useEffect, useState } from 'react';
import { appController } from '../../controllers/appController';
import { useToolbarStore } from '../../store/useToolbarStore';
import { useVisorStore } from '../../store/useVisorStore';
import './ZoomSlider.css';

export default function ZoomSlider() {
  const isZoomActive = useVisorStore((state) => state.activeTool === 'zoom');
  const zoomPercent = useVisorStore((state) => state.zoomPercent);
  const [inputValue, setInputValue] = useState(String(zoomPercent));

  useEffect(() => {
    setInputValue(String(zoomPercent));
  }, [zoomPercent]);

  const isOpen = useToolbarStore((state) => state.isOpen);
  const orientation = useToolbarStore((state) => state.orientation);
  const horizontalSide = useToolbarStore((state) => state.horizontalSide);

  if (!isZoomActive) return null;

  const isTopToolbarOpen =
    isOpen && orientation === 'horizontal' && horizontalSide === 'top';

  const handleStep = (delta) => {
    appController.setZoomPercent(zoomPercent + delta);
  };

  const handleNumberChange = (event) => {
    const raw = event.target.value;
    setInputValue(raw);
    const val = parseFloat(raw);
    if (!Number.isNaN(val) && val >= 10 && val <= 300) {
      appController.setZoomPercent(val);
    }
  };

  const commitNumber = () => {
    const val = parseFloat(inputValue);
    if (Number.isNaN(val)) {
      setInputValue(String(zoomPercent));
      return;
    }
    appController.setZoomPercent(val);
    const clamped = Math.min(300, Math.max(10, Math.round(val * 10) / 10));
    setInputValue(String(clamped));
  };

  return (
    <div
      className={`zoom-slider ${
        isTopToolbarOpen ? 'zoom-slider--below-toolbar' : ''
      }`}
      role="region"
      aria-label="Zoom control"
    >
      <input
        type="range"
        min="10"
        max="300"
        step="0.1"
        value={zoomPercent}
        onChange={(event) =>
          appController.setZoomPercent(Number(event.target.value))
        }
        className="zoom-slider__range"
        aria-label="Zoom percentage slider"
      />
      <button
        type="button"
        className="zoom-slider__btn"
        onClick={() => handleStep(-10)}
        aria-label="Decrease zoom by 10%"
      >
        -
      </button>
      <div className="zoom-slider__number-wrap">
        <input
          type="number"
          min="10"
          max="300"
          step="0.1"
          value={inputValue}
          onChange={handleNumberChange}
          onBlur={commitNumber}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              commitNumber();
            }
          }}
          className="zoom-slider__number"
          aria-label="Zoom percentage"
        />
        <span className="zoom-slider__unit">%</span>
      </div>
      <button
        type="button"
        className="zoom-slider__btn"
        onClick={() => handleStep(10)}
        aria-label="Increase zoom by 10%"
      >
        +
      </button>
    </div>
  );
}
