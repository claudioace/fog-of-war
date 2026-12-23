const TOOLBAR_SIZE = 200;

export function getVisibleBounds({ isOpen, orientation, horizontalSide, verticalSide }) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const isVertical = orientation === 'vertical';
  const left = isOpen && isVertical && verticalSide === 'left' ? TOOLBAR_SIZE : 0;
  const right = vw - (isOpen && isVertical && verticalSide === 'right' ? TOOLBAR_SIZE : 0);
  const top = isOpen && !isVertical && horizontalSide === 'top' ? TOOLBAR_SIZE : 0;
  const bottom = vh - (isOpen && !isVertical && horizontalSide === 'bottom' ? TOOLBAR_SIZE : 0);

  return {
    left,
    right,
    top,
    bottom,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  };
}

export function clampPan(pan, dimensions, toolbarState) {
  const bounds = getVisibleBounds(toolbarState);

  let x = pan.x;
  if (dimensions.width <= bounds.width) {
    x = bounds.left + (bounds.width - dimensions.width) / 2;
  } else {
    const minX = bounds.right - dimensions.width;
    const maxX = bounds.left;
    x = Math.min(maxX, Math.max(minX, pan.x));
  }

  let y = pan.y;
  if (dimensions.height <= bounds.height) {
    y = bounds.top + (bounds.height - dimensions.height) / 2;
  } else {
    const minY = bounds.bottom - dimensions.height;
    const maxY = bounds.top;
    y = Math.min(maxY, Math.max(minY, pan.y));
  }

  return { x, y };
}
