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
const keyboardModeBtn = document.getElementById('keyboard-mode-btn');
const pencilModeBtn = document.getElementById('pencil-mode-btn');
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
function getCanvasCoordinates(e, cvs) {
    const rect = cvs.getBoundingClientRect();
    const objectFit = window.getComputedStyle(cvs).objectFit;
    if (objectFit === 'fill') {
        const scaleX = cvs.width / rect.width;
        const scaleY = cvs.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        return { x, y };
    }
    const canvasAspect = cvs.width / cvs.height;
    const rectAspect = rect.width / rect.height;
    let renderWidth;
    let renderHeight;
    let offsetX;
    let offsetY;
    if (rectAspect > canvasAspect) {
        renderHeight = rect.height;
        renderWidth = rect.height * canvasAspect;
        offsetX = (rect.width - renderWidth) / 2;
        offsetY = 0;
    }
    else {
        renderWidth = rect.width;
        renderHeight = rect.width / canvasAspect;
        offsetX = 0;
        offsetY = (rect.height - renderHeight) / 2;
    }
    const relX = e.clientX - rect.left - offsetX;
    const relY = e.clientY - rect.top - offsetY;
    if (relX < 0 || relX > renderWidth || relY < 0 || relY > renderHeight) {
        return null;
    }
    const x = (relX / renderWidth) * cvs.width;
    const y = (relY / renderHeight) * cvs.height;
    return { x, y };
}
canvas.addEventListener('click', (e) => {
    const coords = getCanvasCoordinates(e, canvas);
    if (coords) {
        game.handleCanvasClick(coords.x, coords.y);
    }
});
window.addEventListener('load', () => {
    game.start();
});
//# sourceMappingURL=app.js.map