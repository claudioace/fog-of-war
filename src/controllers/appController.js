import { useFogStore } from '../store/useFogStore';
import { DEFAULT_PING_CONFIG, usePingStore } from '../store/usePingStore';
import { useHotkeysStore } from '../store/useHotkeysStore';
import { useToolGroupsStore } from '../store/useToolGroupsStore';
import { useToolbarStore } from '../store/useToolbarStore';
import { MAX_VISOR_SIZE, useVisorStore } from '../store/useVisorStore';
import { exportSessionFile, parseSessionFile } from '../utils/sessionStorage';

function createMapThumbnail(imageUrl, maxSide = 280) {
  return new Promise((resolve) => {
    if (!imageUrl) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const largest = Math.max(img.naturalWidth, img.naturalHeight);
      if (!largest) {
        resolve(null);
        return;
      }
      const scale = largest > maxSide ? maxSide / largest : 1;
      const width = Math.max(1, Math.round(img.naturalWidth * scale));
      const height = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/webp', 0.72);
      resolve(dataUrl.startsWith('data:image/webp') ? dataUrl : canvas.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}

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
  toggleConfigureToolbar: () => useToolbarStore.getState().toggleConfiguring(),
  resetFog: () => {
    const { imageUrl } = useVisorStore.getState();
    const { maskCanvas } = useFogStore.getState();
    if (!imageUrl || !maskCanvas) return;

    const confirmed = window.confirm(
      '¿Cubrir todo el mapa con niebla de guerra nuevamente? Se perderán las zonas reveladas.'
    );
    if (!confirmed) return;

    const ctx = maskCanvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
    ctx.restore();

    useFogStore.getState().setPendingFogDataUrl(maskCanvas.toDataURL('image/png'));
  },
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
  toggleFogSettingsModal: () => useFogStore.getState().toggleSettingsOpen(),
  closeFogSettingsModal: () => useFogStore.getState().setSettingsOpen(false),
  togglePingSettingsModal: () => usePingStore.getState().toggleSettingsOpen(),
  closePingSettingsModal: () => usePingStore.getState().setSettingsOpen(false),
  toggleHotkeysModal: () => useHotkeysStore.getState().toggleModalOpen(),
  closeHotkeysModal: () => useHotkeysStore.getState().setModalOpen(false),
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

  measureImageFile: (file) =>
    new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error('No file provided'));
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const dimensions = calculateScaledDimensions(img.naturalWidth, img.naturalHeight);
        resolve({ objectUrl, dimensions, fileName: file.name });
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Could not load image'));
      };
      img.src = objectUrl;
    }),

  applyMeasuredImage: ({ objectUrl, dimensions, fileName }) => {
    const prevUrl = useVisorStore.getState().imageUrl;
    if (prevUrl && prevUrl.startsWith('blob:')) {
      URL.revokeObjectURL(prevUrl);
    }
    useVisorStore.getState().setImage(objectUrl, dimensions, fileName);
  },

  loadMapImage: (file) => {
    if (!file) return;
    const prevUrl = useVisorStore.getState().imageUrl;
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (prevUrl && prevUrl.startsWith('blob:')) {
        URL.revokeObjectURL(prevUrl);
      }
      const dimensions = calculateScaledDimensions(img.naturalWidth, img.naturalHeight);
      useVisorStore.getState().setImage(objectUrl, dimensions, file.name);
    };
    img.src = objectUrl;
  },

  saveSession: async () => {
    const { imageUrl, imageName, dimensions } = useVisorStore.getState();
    const { fogCanvas, maskCanvas, type, color, patternScale } =
      useFogStore.getState();
    const { pingConfig } = usePingStore.getState();
    const { groups } = useToolGroupsStore.getState();
    const { isOpen, orientation, horizontalSide, verticalSide, items } =
      useToolbarStore.getState();
    const { hotkeys, wheelHotkeys } = useHotkeysStore.getState();

    if (!imageUrl || !fogCanvas || !maskCanvas) {
      window.alert('Load a map image before saving a session.');
      return;
    }

const MAX_EXPORTED_MASK_SIZE = 1000;

/**
 * Exports the fog mask canvas as a compact WebP data URL,
 * scaling it down if its longest side exceeds MAX_EXPORTED_MASK_SIZE.
 */
function exportMaskDataUrl(maskCanvas) {
  const { width, height } = maskCanvas;
  const maxSide = Math.max(width, height);

  if (maxSide <= MAX_EXPORTED_MASK_SIZE) {
    return maskCanvas.toDataURL('image/webp', 0.85);
  }

  const scale = MAX_EXPORTED_MASK_SIZE / maxSide;
  const scaledCanvas = document.createElement('canvas');
  scaledCanvas.width = Math.max(1, Math.round(width * scale));
  scaledCanvas.height = Math.max(1, Math.round(height * scale));

  const ctx = scaledCanvas.getContext('2d');
  if (!ctx) {
    return maskCanvas.toDataURL('image/webp', 0.85);
  }

  ctx.drawImage(maskCanvas, 0, 0, scaledCanvas.width, scaledCanvas.height);
  return scaledCanvas.toDataURL('image/webp', 0.85);
}

    const fogDataUrl = exportMaskDataUrl(maskCanvas);
    const thumbnailDataUrl = await createMapThumbnail(imageUrl);
    exportSessionFile({
      imageName,
      dimensions,
      thumbnailDataUrl,
      fogDataUrl,
      fogConfig: { type, color, patternScale },
      pingConfig,
      toolbarState: { isOpen, orientation, horizontalSide, verticalSide, items },
      toolGroups: groups.map(({ isActive, ...rest }) => ({
        ...rest,
        isActive: false,
      })),
      hotkeys,
      wheelHotkeys,
    });
  },

  loadSession: async (file) => {
    if (!file) return;
    try {
      const data = await parseSessionFile(file);
      const restoredItems = [];

      // Reset visor state so the session loads cleanly from scratch
      useVisorStore.setState({
        imageUrl: null,
        imageName: null,
        dimensions: { width: 0, height: 0 },
        pendingSessionMap: null,
        activeTool: 'none',
        pan: { x: 0, y: 0 },
        zoomPercent: 100,
        playerCamera: { x: 0, y: 0 },
        playerScale: 1,
      });

      if (data.toolbar) {
        useToolbarStore.setState({
          isOpen: data.toolbar.isOpen ?? true,
          orientation: data.toolbar.orientation ?? 'horizontal',
          horizontalSide: data.toolbar.horizontalSide ?? 'top',
          verticalSide: data.toolbar.verticalSide ?? 'left',
          ...(Array.isArray(data.toolbar.items)
            ? { items: data.toolbar.items }
            : {}),
        });
        restoredItems.push('Barra de herramientas');
      }

      if (data.fog?.config) {
        useFogStore.getState().setFogConfig(data.fog.config);
        restoredItems.push('Configuración de niebla');
      }

      if (data.ping) {
        usePingStore.getState().updatePingConfig({
          ...DEFAULT_PING_CONFIG,
          ...data.ping,
        });
        restoredItems.push('Configuración de ping');
      }

      if (Array.isArray(data.toolGroups)) {
        useToolGroupsStore.getState().setGroups(data.toolGroups);
        restoredItems.push('Grupos de herramientas');
      }

      if (data.hotkeys && typeof data.hotkeys === 'object') {
        useHotkeysStore.setState((state) => ({
          hotkeys: { ...state.hotkeys, ...data.hotkeys },
        }));
        restoredItems.push('Hotkeys');
      }

      if (data.wheelHotkeys && typeof data.wheelHotkeys === 'object') {
        useHotkeysStore.setState((state) => ({
          wheelHotkeys: { ...state.wheelHotkeys, ...data.wheelHotkeys },
        }));
      }

      if (data.fog?.dataUrl) {
        useFogStore.getState().setPendingFogDataUrl(data.fog.dataUrl);
        restoredItems.push('Máscara de niebla');
      }

      useVisorStore.getState().setPendingSessionMap({
        imageName: data.map?.imageName || null,
        dimensions: data.map?.dimensions || null,
        thumbnailDataUrl: data.map?.thumbnailDataUrl || null,
        restoredItems,
      });
    } catch {
      window.alert('Could not load the session file. Please check the file format.');
    }
  },
};
