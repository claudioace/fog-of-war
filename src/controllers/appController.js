import { useFogStore } from '../store/useFogStore';
import { DEFAULT_PING_CONFIG, usePingStore } from '../store/usePingStore';
import { useToolGroupsStore } from '../store/useToolGroupsStore';
import { useToolbarStore } from '../store/useToolbarStore';
import { MAX_VISOR_SIZE, useVisorStore } from '../store/useVisorStore';
import { exportSessionFile, parseSessionFile } from '../utils/sessionStorage';

function calculateScaledDimensions(naturalWidth, naturalHeight) {
  const maxSide = Math.max(naturalWidth, naturalHeight);
  if (maxSide <= MAX_VISOR_SIZE) {
    return { width: naturalWidth, height: naturalHeight };
  }

  const scale = MAX_VISOR_SIZE / maxSide;
  return {
    width: Math.round(naturalWidth * scale),
    height: Math.round(naturalHeight * scale),
  };
}

let playerWindowRef = null;

export const appController = {
  toggleToolbarOpen: () => useToolbarStore.getState().toggleOpen(),
  rotateToolbar: () => useToolbarStore.getState().toggleOrientation(),
  flipToolbarSide: () => useToolbarStore.getState().toggleSide(),
  togglePanTool: () => useVisorStore.getState().toggleTool('pan'),
  toggleEraserTool: () => useVisorStore.getState().toggleTool('eraser'),
  toggleBrushTool: () => useVisorStore.getState().toggleTool('brush'),
  toggleZoomTool: () => useVisorStore.getState().toggleTool('zoom'),
  setEraserSizePercent: (percent) =>
    useVisorStore.getState().setEraserSizePercent(percent),
  setBrushSizePercent: (percent) =>
    useVisorStore.getState().setBrushSizePercent(percent),
  setZoomPercent: (percent) =>
    useVisorStore.getState().setZoomPercent(percent),
  triggerPing: () => usePingStore.getState().triggerPing(),
  updatePingConfig: (partial) => usePingStore.getState().updatePingConfig(partial),
  setFogConfig: (partial) => useFogStore.getState().setFogConfig(partial),
  toggleSettingsModal: () => useFogStore.getState().toggleSettingsOpen(),
  closeSettingsModal: () => useFogStore.getState().setSettingsOpen(false),
  togglePlayerFlipped: () => useVisorStore.getState().togglePlayerFlipped(),
  toggleToolGroupsModal: () => useToolGroupsStore.getState().toggleModal(),
  closeToolGroupsModal: () => useToolGroupsStore.getState().setModalOpen(false),
  createToolGroup: (data) => useToolGroupsStore.getState().createGroup(data),
  deleteToolGroup: (id) => useToolGroupsStore.getState().deleteGroup(id),
  toggleToolGroupActive: (id) =>
    useToolGroupsStore.getState().toggleGroupActive(id),
  closeToolbox: () => useToolGroupsStore.getState().setToolboxOpen(false),
  togglePlayerWindow: () => {
    if (playerWindowRef && !playerWindowRef.closed) {
      playerWindowRef.close();
      playerWindowRef = null;
      useVisorStore.getState().setPlayerWindowOpen(false);
      useVisorStore.getState().setPlayerViewport(null);
      return;
    }

    const url = `${window.location.origin}${window.location.pathname}?view=player`;
    const win = window.open(url, 'fog-of-war-player', 'width=1024,height=768');
    if (win) {
      playerWindowRef = win;
      useVisorStore.getState().setPlayerWindowOpen(true);
    }
  },

  loadMapImage: (file) => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dimensions = calculateScaledDimensions(img.naturalWidth, img.naturalHeight);
      useVisorStore.getState().setImage(objectUrl, dimensions, file.name);
    };
    img.src = objectUrl;
  },

  saveSession: () => {
    const { imageUrl, imageName, dimensions } = useVisorStore.getState();
    const { fogCanvas, type, color, opacity, patternScale } = useFogStore.getState();
    const { pingConfig } = usePingStore.getState();
    const { groups } = useToolGroupsStore.getState();
    const { isOpen, orientation, horizontalSide, verticalSide } =
      useToolbarStore.getState();

    if (!imageUrl || !fogCanvas) {
      window.alert('Load a map image before saving a session.');
      return;
    }

    const fogDataUrl = fogCanvas.toDataURL('image/png');
    exportSessionFile({
      imageName,
      dimensions,
      fogDataUrl,
      fogConfig: { type, color, opacity, patternScale },
      pingConfig,
      toolbarState: { isOpen, orientation, horizontalSide, verticalSide },
      toolGroups: groups.map(({ isActive, ...rest }) => ({
        ...rest,
        isActive: false,
      })),
    });
  },

  loadSession: async (file) => {
    if (!file) return;
    try {
      const data = await parseSessionFile(file);

      if (data.toolbar) {
        useToolbarStore.setState({
          isOpen: data.toolbar.isOpen ?? true,
          orientation: data.toolbar.orientation ?? 'horizontal',
          horizontalSide: data.toolbar.horizontalSide ?? 'top',
          verticalSide: data.toolbar.verticalSide ?? 'left',
        });
      }

      if (data.fog?.config) {
        useFogStore.getState().setFogConfig(data.fog.config);
      }

      if (data.ping) {
        usePingStore.getState().updatePingConfig({
          ...DEFAULT_PING_CONFIG,
          ...data.ping,
        });
      }

      if (Array.isArray(data.toolGroups)) {
        useToolGroupsStore.getState().setGroups(data.toolGroups);
      }

      if (data.fog?.dataUrl) {
        useFogStore.getState().setPendingFogDataUrl(data.fog.dataUrl);
      }

      const currentImageUrl = useVisorStore.getState().imageUrl;
      if (!currentImageUrl && data.map?.imageName) {
        window.alert(
          `Session loaded. Please select the map image: "${data.map.imageName}"`
        );
      }
    } catch {
      window.alert('Could not load the session file. Please check the file format.');
    }
  },
};
