import { appController } from '../../../controllers/appController';
import { useFogStore } from '../../../store/useFogStore';
import HotkeyInput from '../HotkeyInput';

export default function FogSettingsModule() {
  const type = useFogStore((state) => state.type);
  const color = useFogStore((state) => state.color);
  const opacity = useFogStore((state) => state.opacity);
  const patternScale = useFogStore((state) => state.patternScale);

  const isPattern = type !== 'solid';
  const opacityPercent = Math.round(opacity * 100);

  return (
    <div className="settings-module">
      <h3 className="settings-module__title">Niebla (Fog of War)</h3>

      <div className="settings-module__field">
        <span className="settings-module__label">Tipo de niebla</span>
        <div className="settings-module__segmented">
          <button
            type="button"
            className={`settings-module__option ${
              !isPattern ? 'settings-module__option--active' : ''
            }`}
            onClick={() => appController.setFogConfig({ type: 'solid' })}
          >
            Sólido
          </button>
          <button
            type="button"
            className={`settings-module__option ${
              isPattern ? 'settings-module__option--active' : ''
            }`}
            onClick={() =>
              appController.setFogConfig({
                type: type === 'solid' ? 'clouds' : type,
              })
            }
          >
            Patrón
          </button>
        </div>
      </div>

      <div className="settings-module__row">
        <label htmlFor="fog-color-picker" className="settings-module__label">
          Color base
        </label>
        <input
          id="fog-color-picker"
          type="color"
          className="settings-module__color"
          value={color}
          onChange={(event) =>
            appController.setFogConfig({ color: event.target.value })
          }
        />
      </div>

      {isPattern && (
        <>
          <div className="settings-module__field">
            <span className="settings-module__label">Estilo de patrón</span>
            <div className="settings-module__segmented">
              <button
                type="button"
                className={`settings-module__option ${
                  type === 'clouds' ? 'settings-module__option--active' : ''
                }`}
                onClick={() => appController.setFogConfig({ type: 'clouds' })}
              >
                Nubes / Niebla
              </button>
              <button
                type="button"
                className={`settings-module__option ${
                  type === 'pattern' ? 'settings-module__option--active' : ''
                }`}
                onClick={() => appController.setFogConfig({ type: 'pattern' })}
              >
                Trama sutil
              </button>
            </div>
          </div>

          <div className="settings-module__field">
            <div className="settings-module__row">
              <label
                htmlFor="fog-pattern-scale"
                className="settings-module__label"
              >
                Escala del patrón
              </label>
              <span className="settings-module__value">
                {patternScale.toFixed(1)}x
              </span>
            </div>
            <input
              id="fog-pattern-scale"
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              className="settings-module__slider"
              value={patternScale}
              onChange={(event) =>
                appController.setFogConfig({
                  patternScale: Number(event.target.value),
                })
              }
            />
          </div>
        </>
      )}

      <div className="settings-module__field">
        <div className="settings-module__row">
          <label htmlFor="fog-opacity-slider" className="settings-module__label">
            Opacidad
          </label>
          <span className="settings-module__value">{opacityPercent}%</span>
        </div>
        <input
          id="fog-opacity-slider"
          type="range"
          min="0"
          max="100"
          step="1"
          className="settings-module__slider"
          value={opacityPercent}
          onChange={(event) =>
            appController.setFogConfig({
              opacity: Number(event.target.value) / 100,
            })
          }
        />
      </div>

      <HotkeyInput toolId="resetFog" label="Hotkey Niebla" />
      <HotkeyInput toolId="fogSettings" label="Hotkey Config Niebla" />
    </div>
  );
}
