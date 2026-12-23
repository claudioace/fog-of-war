import Toolbar from './components/Toolbar/Toolbar';
import RotateToolbarButton from './components/Toolbar/buttons/RotateToolbarButton';
import FlipToolbarSideButton from './components/Toolbar/buttons/FlipToolbarSideButton';
import LoadImageButton from './components/Toolbar/buttons/LoadImageButton';
import PanButton from './components/Toolbar/buttons/PanButton';
import PingButton from './components/Toolbar/buttons/PingButton';
import PingOverlay from './components/PingOverlay/PingOverlay';
import Visor from './components/Visor/Visor';

export default function App() {
  return (
    <main className="app-workspace">
      <Toolbar>
        <RotateToolbarButton />
        <FlipToolbarSideButton />
        <LoadImageButton />
        <PanButton />
        <PingButton />
      </Toolbar>
      <Visor />
      <PingOverlay />
    </main>
  );
}
