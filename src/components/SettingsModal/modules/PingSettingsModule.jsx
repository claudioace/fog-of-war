import { appController } from '../../../controllers/appController';
import { usePingStore } from '../../../store/usePingStore';
import HotkeyInput from '../HotkeyInput';

export default function PingSettingsModule() {
  const pingConfig = usePingStore((state) => state.pingConfig);

  return (
    <div className="settings-module">
      <h3 className="settings-module__title">Ping / Radar</h3>

      <div className="settings-module__row">
        <label htmlFor="ping-color-picker" className="settings-module__label">
          Color de ping
        </label>
        <input
          id="ping-color-picker"
          type="color"
          className="settings-module__color"
          value={pingConfig.color}
          onChange={(event) =>
            appController.updatePingConfig({ color: event.target.value })
          }
        />
      </div>

      <div className="settings-module__field">
        <div className="settings-module__row">
          <label htmlFor="ping-ring-count" className="settings-module__label">
            Cantidad de círculos
          </label>
          <span className="settings-module__value">{pingConfig.ringCount}</span>
        </div>
        <input
          id="ping-ring-count"
          type="range"
          min="1"
          max="8"
          step="1"
          className="settings-module__slider"
          value={pingConfig.ringCount}
          onChange={(event) =>
            appController.updatePingConfig({
              ringCount: Number(event.target.value),
            })
          }
        />
      </div>

      <div className="settings-module__field">
        <div className="settings-module__row">
          <label htmlFor="ping-speed" className="settings-module__label">
            Velocidad
          </label>
          <span className="settings-module__value">{pingConfig.speed}x</span>
        </div>
        <input
          id="ping-speed"
          type="range"
          min="0.5"
          max="3"
          step="0.1"
          className="settings-module__slider"
          value={pingConfig.speed}
          onChange={(event) =>
            appController.updatePingConfig({
              speed: Number(event.target.value),
            })
          }
        />
      </div>

      <div className="settings-module__field">
        <div className="settings-module__row">
          <label htmlFor="ping-duration" className="settings-module__label">
            Duración
          </label>
          <span className="settings-module__value">
            {pingConfig.durationMs} ms
          </span>
        </div>
        <input
          id="ping-duration"
          type="range"
          min="400"
          max="3000"
          step="100"
          className="settings-module__slider"
          value={pingConfig.durationMs}
          onChange={(event) =>
            appController.updatePingConfig({
              durationMs: Number(event.target.value),
            })
          }
        />
      </div>

      <div className="settings-module__field">
        <div className="settings-module__row">
          <label htmlFor="ping-line-width" className="settings-module__label">
            Grosor
          </label>
          <span className="settings-module__value">
            {pingConfig.lineWidth} px
          </span>
        </div>
        <input
          id="ping-line-width"
          type="range"
          min="2"
          max="40"
          step="1"
          className="settings-module__slider"
          value={pingConfig.lineWidth}
          onChange={(event) =>
            appController.updatePingConfig({
              lineWidth: Number(event.target.value),
            })
          }
        />
      </div>

      <button
        type="button"
        className="settings-module__button"
        onClick={appController.triggerPing}
      >
        Probar Ping
      </button>

      <HotkeyInput toolId="ping" label="Hotkey Ping" />
      <HotkeyInput toolId="pingSettings" label="Hotkey Config Ping" />
    </div>
  );
}
