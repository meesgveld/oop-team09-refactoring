import SceneGame from './SceneGame.js';

const canvas: HTMLCanvasElement = document.getElementById('game') as HTMLCanvasElement;

// SET THE RESOLUTION HERE
// This ensures the internal drawing space matches your map exactly.
canvas.width = 608;  // 38 tiles * 16px
canvas.height = 448; // 28 tiles * 16px

const game: SceneGame = new SceneGame(canvas);

window.addEventListener('load', () => {
  game.start();
});
