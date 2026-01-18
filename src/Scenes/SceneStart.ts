import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import Level from './Level.js';
import Scene from './Scene.js';
import LeaderboardScene from './LeaderboardScene.js';

export default class SceneStart extends Scene {
  private starting: boolean;
  private openLeaderboard: boolean | LeaderboardScene | null;

  private backgroundImage: HTMLImageElement;
  private buttonImage: HTMLImageElement;
  private spaceToPlayImage: HTMLImageElement;

  private buttonX: number = 20;
  private buttonY: number = 150;
  private buttonWidth: number = 80;
  private buttonHeight: number = 80;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.starting = false;
    this.openLeaderboard = false;

    this.backgroundImage = new Image();
    this.backgroundImage.src = 'assets/Backdrop.png';
    this.buttonImage = new Image();
    this.buttonImage.src = 'assets/TrophyIcon.png';
    this.spaceToPlayImage = new Image();
    this.spaceToPlayImage.src = 'assets/Space2Play.png';
  }

  public processInput(keyListener: KeyListener): void {
    if (keyListener.keyPressed(KeyListener.KEY_SPACE)) {
      this.starting = true;
    }
  }

  public handleMouseClick(x: number, y: number): void {
    if (x >= this.buttonX &&
        x <= this.buttonX + this.buttonWidth &&
        y >= this.buttonY &&
        y <= this.buttonY + this.buttonHeight) {
      this.starting = true;
      this.openLeaderboard = true;
    }
  }

  public update(delta: number): void {
    return;
  }

  public getNextScene(): Scene | null {
    if (this.starting) {
      return new Level(this.boardSize);
    }
    if (this.openLeaderboard) {
      return new LeaderboardScene(this.boardSize);
    }
    return null;
  }

  public render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;
    ctx.imageSmoothingEnabled = false;

    ctx.drawImage(this.backgroundImage, 0, 0, canvas.width, canvas.height);

    ctx.drawImage(
      this.buttonImage,
      this.buttonX,
      this.buttonY,
      this.buttonWidth,
      this.buttonHeight);

      const imgWidth: number = 300;
      const imgHeight: number = 100;

      ctx.drawImage(
        this.spaceToPlayImage,
        (this.boardSize.x - imgWidth) / 2,
        (this.boardSize.y - imgHeight) / 2,
        imgWidth,
        imgHeight);
    }
}
