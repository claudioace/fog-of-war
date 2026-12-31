/**
 * Serializes the current session (map reference, fog PNG + config, toolbar state)
 * and triggers a local `.fow` file download.
 */
export function exportSessionFile({
  imageName,
  dimensions,
  thumbnailDataUrl,
  fogDataUrl,
  fogConfig,
  pingConfig,
  toolbarState,
  toolGroups,
  hotkeys,
  wheelHotkeys,
}) {
  const payload = {
    version: 1,
    savedAt: new Date().toISOString(),
    map: {
      imageName: imageName || null,
      dimensions,
      thumbnailDataUrl: thumbnailDataUrl || null,
    },
    fog: {
      config: fogConfig,
      dataUrl: fogDataUrl,
    },
    ping: pingConfig,
    toolbar: toolbarState,
    toolGroups: toolGroups || [],
    hotkeys: hotkeys || null,
    wheelHotkeys: wheelHotkeys || null,
  };

  const blob = new Blob([JSON.stringify(payload)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const baseName = imageName ? imageName.replace(/\.[^/.]+$/, '') : 'session';

  const link = document.createElement('a');
  link.href = url;
  link.download = `${baseName}.fow`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Reads and validates a `.fow` or `.json` session file selected by the user.
 */
export async function parseSessionFile(file) {
  const text = await file.text();
  const data = JSON.parse(text);

  if (!data || typeof data !== 'object' || data.version !== 1 || !data.fog) {
    throw new Error('Invalid session file format.');
  }

  return data;
}
