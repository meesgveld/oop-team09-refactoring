import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Scene from './Scene.js';
import SceneStart from './SceneStart.js';

export default class SceneLose extends Scene {
  private restart: boolean;

  private backgroundImage: HTMLImageElement;
  private loseImage: HTMLImageElement;
  private spaceToRestartImage: HTMLImageElement;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.restart = false;

    this.backgroundImage = new Image();
    this.backgroundImage.src = 'assets/Backdrop.png';
    this.loseImage = new Image();
    this.loseImage.src = 'assets/YouLose.png';
    this.spaceToRestartImage = new Image();
    this.spaceToRestartImage.src = 'assets/Space2Restart.png';
  }

  public processInput(keyListener: KeyListener): void {
    if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
      this.restart = true;
    }
  }

  public update(delta: number): void {
    return;
  }

  public getNextScene(): Scene | null {
    if (this.restart) {
      return new SceneStart(this.boardSize);
    }
    return null;
  }

  public render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;

    ctx.drawImage(
      this.backgroundImage,
      0,
      0,
      this.boardSize.x,
      this.boardSize.y);

    const imgWidth: number = 400;
    const imgHeight: number = 100;
    ctx.drawImage(
      this.loseImage,
      (this.boardSize.x - imgWidth) / 2,
      this.boardSize.y / 2 - 150,
      imgWidth,
      imgHeight);

    const restartImgWidth: number = 300;
    const restartImgHeight: number = 100;
    ctx.drawImage(
      this.spaceToRestartImage,
      (this.boardSize.x - restartImgWidth) / 2,
      (this.boardSize.y - restartImgHeight) / 2 + 100,
      restartImgWidth,
      restartImgHeight);
  }
}
