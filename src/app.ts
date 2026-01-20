import SceneGame from './SceneGame.js';

const canvas: HTMLCanvasElement = document.getElementById('game') as HTMLCanvasElement;

// SET THE RESOLUTION HERE
// This ensures the internal drawing space matches your map exactly.
canvas.width = 608;  // 38 tiles * 16px
canvas.height = 448; // 28 tiles * 16px

const game: SceneGame = new SceneGame(canvas);

// Wire HTML credits button to the game when on the start screen
const creditsButtonElement: HTMLButtonElement | null = document.getElementById('credits-button') as HTMLButtonElement | null;
if (creditsButtonElement) {
  creditsButtonElement.addEventListener('click', () => {
    game.handleCreditsButtonClick();
  });
}

window.addEventListener('load', () => {
  game.start();
});
