import SceneGame from './SceneGame.js';

const canvas: HTMLCanvasElement = document.getElementById('game') as HTMLCanvasElement;

// SET THE RESOLUTION HERE
// This ensures the internal drawing space matches map exactly
canvas.width = 608; // 38 tiles * 16px
canvas.height = 448; // 28 tiles * 16px

const game: SceneGame = new SceneGame(canvas);

// Wire HTML credits button to the game when on the start screen
const creditsButtonElement: HTMLButtonElement | null = document.getElementById('credits-button') as HTMLButtonElement | null;
if (creditsButtonElement) {
  creditsButtonElement.addEventListener('click', () => {
    game.handleCreditsButtonClick();
  });
}

// Wire HTML mode buttons to toggle input mode
const keyboardModeBtn: HTMLButtonElement | null = document.getElementById('keyboard-mode-btn') as HTMLButtonElement | null;
const pencilModeBtn: HTMLButtonElement | null = document.getElementById('pencil-mode-btn') as HTMLButtonElement | null;

if (keyboardModeBtn) {
  keyboardModeBtn.addEventListener('click', () => {
    game.handleModeButtonClick();
  });
}

if (pencilModeBtn) {
  pencilModeBtn.addEventListener('click', () => {
    game.handleModeButtonClick();
  });
}

/**
 * Calculates correct canvas coordinates accounting for object-fit: contain
 * which may center the canvas content with empty space on sides.
 * Also handles object-fit: fill where the canvas stretches to fill the viewport.
 * @param e Mouse event to get coordinates from.
 * @param cvs The canvas element.
 * @returns The canvas-relative coordinates { x, y } or null if outside the canvas area.
 */
function getCanvasCoordinates(
  e: MouseEvent,
  cvs: HTMLCanvasElement
): { x: number; y: number } | null {
  const rect: DOMRect = cvs.getBoundingClientRect();
  const objectFit: string = window.getComputedStyle(cvs).objectFit;

  // For 'fill' mode, canvas stretches to fill - simple scaling
  if (objectFit === 'fill') {
    const scaleX: number = cvs.width / rect.width;
    const scaleY: number = cvs.height / rect.height;
    const x: number = (e.clientX - rect.left) * scaleX;
    const y: number = (e.clientY - rect.top) * scaleY;
    return { x, y };
  }

  // For 'contain' mode, calculate actual rendered size (accounting for black bars)
  const canvasAspect: number = cvs.width / cvs.height;
  const rectAspect: number = rect.width / rect.height;

  let renderWidth: number;
  let renderHeight: number;
  let offsetX: number;
  let offsetY: number;

  if (rectAspect > canvasAspect) {
    // Window is wider than canvas aspect - black bars on left/right
    renderHeight = rect.height;
    renderWidth = rect.height * canvasAspect;
    offsetX = (rect.width - renderWidth) / 2;
    offsetY = 0;
  } else {
    // Window is taller than canvas aspect - black bars on top/bottom
    renderWidth = rect.width;
    renderHeight = rect.width / canvasAspect;
    offsetX = 0;
    offsetY = (rect.height - renderHeight) / 2;
  }

  // Calculate position relative to actual rendered canvas area
  const relX: number = e.clientX - rect.left - offsetX;
  const relY: number = e.clientY - rect.top - offsetY;

  // Check if click is within the actual canvas area
  if (relX < 0 || relX > renderWidth || relY < 0 || relY > renderHeight) {
    return null;
  }

  // Scale to canvas coordinates
  const x: number = (relX / renderWidth) * cvs.width;
  const y: number = (relY / renderHeight) * cvs.height;

  return { x, y };
}

// Wire canvas click events for in-game buttons
canvas.addEventListener('click', (e: MouseEvent) => {
  const coords: { x: number; y: number } | null = getCanvasCoordinates(e, canvas);
  if (coords) {
    game.handleCanvasClick(coords.x, coords.y);
  }
});

window.addEventListener('load', () => {
  game.start();
});
