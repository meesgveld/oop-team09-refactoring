import SceneGame from './SceneGame.js';

const game: SceneGame = new SceneGame(document.getElementById('game') as HTMLCanvasElement);

window.addEventListener('load', () => {
  game.start();
});
