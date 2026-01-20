import SceneGame from './SceneGame.js';
const canvas = document.getElementById('game');
canvas.width = 608;
canvas.height = 448;
const game = new SceneGame(canvas);
const creditsButtonElement = document.getElementById('credits-button');
if (creditsButtonElement) {
    creditsButtonElement.addEventListener('click', () => {
        game.handleCreditsButtonClick();
    });
}
window.addEventListener('load', () => {
    game.start();
});
//# sourceMappingURL=app.js.map