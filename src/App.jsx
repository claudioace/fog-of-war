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
import ToolGroupsButton from './components/Toolbar/buttons/ToolGroupsButton';
import ToolGroupsModal from './components/ToolGroupsModal/ToolGroupsModal';
import RestoreSessionModal from './components/RestoreSessionModal/RestoreSessionModal';
import ToolGroupWindow from './components/ToolGroupWindow/ToolGroupWindow';
import ToolboxModal from './components/ToolboxModal/ToolboxModal';
import SettingsModal from './components/SettingsModal/SettingsModal';
import FogSettingsModule from './components/SettingsModal/modules/FogSettingsModule';
import PingSettingsModule from './components/SettingsModal/modules/PingSettingsModule';
import EraserSlider from './components/EraserSlider/EraserSlider';
import ZoomSlider from './components/ZoomSlider/ZoomSlider';
import PingOverlay from './components/PingOverlay/PingOverlay';
import Visor from './components/Visor/Visor';
import { useToolGroupsStore } from './store/useToolGroupsStore';
import { useVisorStore } from './store/useVisorStore';

export default function App() {
  const isPlayerView =
    new URLSearchParams(window.location.search).get('view') === 'player';
  const isPlayerFlipped = useVisorStore((state) => state.isPlayerFlipped);
  const toolGroups = useToolGroupsStore((state) => state.groups);
  const isToolGroupsModalOpen = useToolGroupsStore(
    (state) => state.isModalOpen
  );
  const configuringGroupId = useToolGroupsStore(
    (state) => state.configuringGroupId
  );
  const nextZIndex = useToolGroupsStore((state) => state.nextZIndex);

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
        <ToolGroupsButton />
      </Toolbar>
      <EraserSlider />
      <ZoomSlider />
      <Visor />
      <PingOverlay />
      <ToolGroupsModal />
      {configuringGroupId && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: nextZIndex + 2,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
          }}
          aria-hidden="true"
        />
      )}
      <ToolboxModal groupId={configuringGroupId} />
      {isToolGroupsModalOpen &&
        toolGroups
          .filter((group) => group.isActive)
          .map((group, index) => (
            <ToolGroupWindow key={group.id} group={group} index={index} />
          ))}
      <SettingsModal>
        <FogSettingsModule />
        <PingSettingsModule />
      </SettingsModal>
      <RestoreSessionModal />
    </main>
  );
}
