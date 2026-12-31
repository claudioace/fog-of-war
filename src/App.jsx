import { useEffect } from 'react';
import Toolbar from './components/Toolbar/Toolbar';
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
import HotkeysModal from './components/HotkeysModal/HotkeysModal';
import Visor from './components/Visor/Visor';
import { useToolbarStore } from './store/useToolbarStore';
import { useToolGroupsStore } from './store/useToolGroupsStore';
import { useVisorStore } from './store/useVisorStore';
import { useFogStore } from './store/useFogStore';
import { usePingStore } from './store/usePingStore';
import {
  parseKeyboardEventToHotkey,
  useHotkeysStore,
} from './store/useHotkeysStore';
import { TOOL_MAP } from './utils/toolRegistry';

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
  const isConfiguringToolbar = useToolbarStore((state) => state.isConfiguring);
  const isFogSettingsOpen = useFogStore((state) => state.isSettingsOpen);
  const isPingSettingsOpen = usePingStore((state) => state.isSettingsOpen);
  const nextZIndex = useToolGroupsStore((state) => state.nextZIndex);

  useEffect(() => {
    if (isPlayerView) return;

    const handleKeyDown = (event) => {
      if (event.target?.closest?.('input, textarea, select')) return;
      if (
        useToolbarStore.getState().isConfiguring ||
        useToolGroupsStore.getState().configuringGroupId
      ) {
        return;
      }

      const combo = parseKeyboardEventToHotkey(event);
      if (!combo) return;

      const { hotkeys } = useHotkeysStore.getState();
      const matchedToolId = Object.keys(hotkeys).find(
        (id) => hotkeys[id] === combo
      );
      if (!matchedToolId) return;

      const tool = TOOL_MAP[matchedToolId];
      if (!tool) return;

      event.preventDefault();
      if (tool.requiresMap && !useVisorStore.getState().imageUrl) return;
      tool.action?.();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlayerView]);

  useEffect(() => {
    if (isPlayerView) return;

    const handleWheel = (event) => {
      if (
        useToolbarStore.getState().isConfiguring ||
        useToolGroupsStore.getState().configuringGroupId ||
        useHotkeysStore.getState().isModalOpen
      ) {
        return;
      }

      if (event.metaKey) return;
      const modCount =
        (event.ctrlKey ? 1 : 0) +
        (event.altKey ? 1 : 0) +
        (event.shiftKey ? 1 : 0);
      if (modCount > 1) return;

      let wheelCombo = 'wheel';
      if (event.ctrlKey) wheelCombo = 'Ctrl+wheel';
      else if (event.altKey) wheelCombo = 'Alt+wheel';
      else if (event.shiftKey) wheelCombo = 'Shift+wheel';

      const { wheelHotkeys } = useHotkeysStore.getState();
      const matchedToolId = Object.keys(wheelHotkeys).find(
        (id) => wheelHotkeys[id] === wheelCombo
      );
      if (!matchedToolId) return;

      const visor = useVisorStore.getState();
      if (!visor.imageUrl) return;

      event.preventDefault();

      if (visor.activeTool !== matchedToolId) {
        visor.toggleTool(matchedToolId);
      }

      const direction = event.deltaY < 0 ? 1 : -1;
      if (matchedToolId === 'zoom') {
        const step = ((300 - 10) / 10) * direction;
        visor.setZoomPercent(visor.zoomPercent + step);
      } else if (matchedToolId === 'eraser') {
        const step = ((25 - 1) / 10) * direction;
        visor.setEraserSizePercent(
          Math.min(25, Math.max(1, Math.round((visor.eraserSizePercent + step) * 10) / 10))
        );
      } else if (matchedToolId === 'brush') {
        const step = ((25 - 1) / 10) * direction;
        visor.setBrushSizePercent(
          Math.min(25, Math.max(1, Math.round((visor.brushSizePercent + step) * 10) / 10))
        );
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [isPlayerView]);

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
      <Toolbar />
      <EraserSlider />
      <ZoomSlider />
      <Visor />
      <PingOverlay />
      <ToolGroupsModal />
      {(configuringGroupId || isConfiguringToolbar) && (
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
      <ToolboxModal
        groupId={configuringGroupId}
        isToolbar={isConfiguringToolbar}
      />
      {isToolGroupsModalOpen &&
        toolGroups
          .filter((group) => group.isActive)
          .map((group, index) => (
            <ToolGroupWindow key={group.id} group={group} index={index} />
          ))}
      <SettingsModal
        isOpen={isFogSettingsOpen}
        onClose={() => useFogStore.getState().setSettingsOpen(false)}
        title="Configuración de Niebla"
      >
        <FogSettingsModule />
      </SettingsModal>
      <SettingsModal
        isOpen={isPingSettingsOpen}
        onClose={() => usePingStore.getState().setSettingsOpen(false)}
        title="Configuración de Ping"
      >
        <PingSettingsModule />
      </SettingsModal>
      <HotkeysModal />
      <RestoreSessionModal />
    </main>
  );
}
