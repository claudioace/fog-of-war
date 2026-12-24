import Toolbar from './components/Toolbar/Toolbar';
import RotateToolbarButton from './components/Toolbar/buttons/RotateToolbarButton';
import FlipToolbarSideButton from './components/Toolbar/buttons/FlipToolbarSideButton';
import LoadImageButton from './components/Toolbar/buttons/LoadImageButton';
import PanButton from './components/Toolbar/buttons/PanButton';
import EraserButton from './components/Toolbar/buttons/EraserButton';
import BrushButton from './components/Toolbar/buttons/BrushButton';
import ZoomButton from './components/Toolbar/buttons/ZoomButton';
import PingButton from './components/Toolbar/buttons/PingButton';
import SaveSessionButton from './components/Toolbar/buttons/SaveSessionButton';
import LoadSessionButton from './components/Toolbar/buttons/LoadSessionButton';
import FogSettingsButton from './components/Toolbar/buttons/FogSettingsButton';
import DuplicateScreenButton from './components/Toolbar/buttons/DuplicateScreenButton';
import FlipPlayerScreenButton from './components/Toolbar/buttons/FlipPlayerScreenButton';
import SettingsModal from './components/SettingsModal/SettingsModal';
import FogSettingsModule from './components/SettingsModal/modules/FogSettingsModule';
import PingSettingsModule from './components/SettingsModal/modules/PingSettingsModule';
import EraserSlider from './components/EraserSlider/EraserSlider';
import ZoomSlider from './components/ZoomSlider/ZoomSlider';
import PingOverlay from './components/PingOverlay/PingOverlay';
import Visor from './components/Visor/Visor';
import { useVisorStore } from './store/useVisorStore';

export default function App() {
  const isPlayerView =
    new URLSearchParams(window.location.search).get('view') === 'player';
  const isPlayerFlipped = useVisorStore((state) => state.isPlayerFlipped);

  if (isPlayerView) {
    return (
      <main
        className="app-workspace"
        style={isPlayerFlipped ? { transform: 'rotate(180deg)' } : undefined}
      >
        <Visor isPlayerView />
        <PingOverlay isPlayerView />
      </main>
    );
  }

  return (
    <main className="app-workspace">
      <Toolbar>
        <RotateToolbarButton />
        <FlipToolbarSideButton />
        <LoadImageButton />
        <PanButton />
        <EraserButton />
        <BrushButton />
        <ZoomButton />
        <PingButton />
        <SaveSessionButton />
        <LoadSessionButton />
        <FogSettingsButton />
        <DuplicateScreenButton />
        <FlipPlayerScreenButton />
      </Toolbar>
      <EraserSlider />
      <ZoomSlider />
      <Visor />
      <PingOverlay />
      <SettingsModal>
        <FogSettingsModule />
        <PingSettingsModule />
      </SettingsModal>
    </main>
  );
}
