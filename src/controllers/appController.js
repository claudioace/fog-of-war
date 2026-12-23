import { usePingStore } from '../store/usePingStore';
import { useToolbarStore } from '../store/useToolbarStore';
import { MAX_VISOR_SIZE, useVisorStore } from '../store/useVisorStore';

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

export const appController = {
  toggleToolbarOpen: () => useToolbarStore.getState().toggleOpen(),
  rotateToolbar: () => useToolbarStore.getState().toggleOrientation(),
  flipToolbarSide: () => useToolbarStore.getState().toggleSide(),
  togglePanTool: () => useVisorStore.getState().toggleTool('pan'),
  triggerPing: () => usePingStore.getState().triggerPing(),
  loadMapImage: (file) => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dimensions = calculateScaledDimensions(img.naturalWidth, img.naturalHeight);
      useVisorStore.getState().setImage(objectUrl, dimensions);
    };
    img.src = objectUrl;
  },
};
