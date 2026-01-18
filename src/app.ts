import SceneGame from './SceneGame.js';

const canvas: HTMLCanvasElement = document.getElementById('game') as HTMLCanvasElement;

// SET THE RESOLUTION HERE
// This ensures the internal drawing space matches your map exactly.
canvas.width = 608;  // 38 tiles * 16px
canvas.height = 448; // 28 tiles * 16px

const game: SceneGame = new SceneGame(canvas);

// Add click handler for spawn buttons
canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  // Scale from display coordinates to canvas coordinates
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (event.clientX - rect.left) * scaleX;
  const y = (event.clientY - rect.top) * scaleY;
  game.handleCanvasClick(x, y);
});

window.addEventListener('load', () => {
  game.start();
});
