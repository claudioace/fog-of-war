function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) {
    return `rgba(18, 22, 32, ${alpha})`;
  }
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Creates a seamless offscreen tile with soft overlapping mist/cloud shapes
 * to give the fog layer a subtle atmospheric texture.
 */
function createCloudPattern(ctx, scale = 1) {
  const tileSize = Math.max(32, Math.round(128 * scale));
  const tile = document.createElement('canvas');
  tile.width = tileSize;
  tile.height = tileSize;
  const tCtx = tile.getContext('2d');

  if (!tCtx) return null;

  const puffs = [
    { x: 0.25, y: 0.28, r: 0.34, alpha: 0.14 },
    { x: 0.75, y: 0.22, r: 0.3, alpha: 0.12 },
    { x: 0.5, y: 0.59, r: 0.38, alpha: 0.16 },
    { x: 0.16, y: 0.81, r: 0.28, alpha: 0.1 },
    { x: 0.84, y: 0.75, r: 0.31, alpha: 0.12 },
  ];

  for (const puff of puffs) {
    const px = puff.x * tileSize;
    const py = puff.y * tileSize;
    const pr = puff.r * tileSize;
    const grad = tCtx.createRadialGradient(px, py, 0, px, py, pr);
    grad.addColorStop(0, `rgba(180, 195, 220, ${puff.alpha})`);
    grad.addColorStop(1, 'rgba(180, 195, 220, 0)');
    tCtx.fillStyle = grad;
    tCtx.beginPath();
    tCtx.arc(px, py, pr, 0, Math.PI * 2);
    tCtx.fill();
  }

  return ctx.createPattern(tile, 'repeat');
}

/**
 * Creates a subtle diagonal hatch pattern for the 'pattern' fog style.
 */
function createDiagonalPattern(ctx, scale = 1) {
  const tileSize = Math.max(12, Math.round(24 * scale));
  const tile = document.createElement('canvas');
  tile.width = tileSize;
  tile.height = tileSize;
  const tCtx = tile.getContext('2d');
  if (!tCtx) return null;

  tCtx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
  tCtx.lineWidth = 2;
  tCtx.beginPath();
  tCtx.moveTo(0, tileSize);
  tCtx.lineTo(tileSize, 0);
  tCtx.moveTo(-tileSize / 2, tileSize / 2);
  tCtx.lineTo(tileSize / 2, -tileSize / 2);
  tCtx.moveTo(tileSize / 2, tileSize * 1.5);
  tCtx.lineTo(tileSize * 1.5, tileSize / 2);
  tCtx.stroke();

  return ctx.createPattern(tile, 'repeat');
}

/**
 * Fills the given fog canvas using the provided style configuration
 * (`type`: 'clouds' | 'solid' | 'pattern', `color`, `opacity`).
 */
export function fillFogLayer(
  canvas,
  { type = 'clouds', color = '#000000', opacity = 0.5, patternScale = 1 } = {}
) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width, height } = canvas;
  if (width === 0 || height === 0) return;

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, width, height);

  if (type === 'solid') {
    ctx.fillStyle = hexToRgba(color, opacity);
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
    return;
  }

  const baseGradient = ctx.createLinearGradient(0, 0, width, height);
  baseGradient.addColorStop(0, hexToRgba(color, opacity));
  baseGradient.addColorStop(0.5, hexToRgba(color, Math.min(1, opacity + 0.02)));
  baseGradient.addColorStop(1, hexToRgba(color, opacity));

  ctx.fillStyle = baseGradient;
  ctx.fillRect(0, 0, width, height);

  const pattern =
    type === 'pattern'
      ? createDiagonalPattern(ctx, patternScale)
      : createCloudPattern(ctx, patternScale);
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.restore();
}

/**
 * Restores a previously exported fog PNG dataURL onto the fog canvas.
 */
export function drawFogFromDataUrl(canvas, dataUrl) {
  if (!canvas || !dataUrl) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const img = new Image();
  img.onload = () => {
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.restore();
  };
  img.src = dataUrl;
}
