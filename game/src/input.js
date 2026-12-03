// Keyboard and mouse for the market. Clicks land on stalls, price buttons
// and the build menu; keys do the same for a keyboard-only player.
// Actions are taken once per press (takeActions drains them).

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_CUT_WILT = 4;
export const ACTION_NEXT_DAY = 8;
export const ACTION_PRICE_VIEW = 16;
export const ACTION_BUILD_VIEW = 32;

export function createInput(canvas) {
  let actions = 0;
  let priceDelta = 0;
  let selected = 0;
  const keys = new Set();
  const clicks = [];

  function onKeyDown(event) {
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') actions |= ACTION_CONFIRM;
    else if (event.code === 'Escape' || event.code === 'KeyP') actions |= ACTION_PAUSE;
    else if (event.code === 'KeyF') actions |= ACTION_CUT_WILT;
    else if (event.code === 'KeyN') actions |= ACTION_NEXT_DAY;
    else if (event.code === 'KeyV') actions |= ACTION_PRICE_VIEW;
    else if (event.code === 'KeyB') actions |= ACTION_BUILD_VIEW;
    else if (event.code === 'ArrowUp' || event.code === 'Equal') priceDelta += 1;
    else if (event.code === 'ArrowDown' || event.code === 'Minus') priceDelta -= 1;
    else if (event.code.startsWith('Digit')) {
      const n = Number(event.code.slice(5));
      if (n >= 1 && n <= 5) selected = n - 1;
    }
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function onPointer(event) {
    const rect = canvas.getBoundingClientRect();
    clicks.push({
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    });
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointer);

  return {
    /** Actions pressed since the last call, drained. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Price steps pressed since the last call, drained. */
    takePriceDelta() {
      const taken = priceDelta;
      priceDelta = 0;
      return taken;
    },
    /** The stall the number keys selected (0-4). */
    selectedStall() {
      return selected;
    },
    selectStall(index) {
      selected = index;
    },
    /** Clicks since the last call, drained. */
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    /** Arrow keys held: -1, 0 or 1 (the same as the price keys). */
    direction() {
      if (keys.has('ArrowLeft') || keys.has('KeyA')) return -1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) return 1;
      return 0;
    },
  };
}
