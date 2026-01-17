import Enemy from './Enemy.js';
import Vector2 from '../Vector2.js';
import Sprite from '../Sprite.js';
import CanvasRenderer from '../CanvasRenderer.js';

export default class Blob extends Enemy {
  private sprite: Sprite;
  private frameTimer: number = 0;
  private readonly frameDuration: number = 0.12;

  // restored Animation State Control
  private currentAction: 'idle' | 'walk' | 'attack01' | 'attack02' | 'hurt' | 'death' = 'idle';

  public constructor(position: Vector2) {
    super(position, new Vector2(0, 0), 16, 16, 1, 1, 2, 1);
    this.sprite = new Sprite(0, 0, 100, 100, CanvasRenderer.loadNewImage('./src/Assets/slime.png'));
  }

  public override update(deltaTime: number): void {
    // 1. Priority Animation: Death
    if (this.currentAction === 'death') {
      this.playAnimation(deltaTime, 34, 37, false); // Frames 35-38
      return;
    }

    // 2. Movement Logic (Inherited from Entity)
    const speedThisFrame: number = (this.speed / 1000) * deltaTime;
    const distanceRemaining: number = this.moveTowards(this.destinationPosition, speedThisFrame);

    // 3. Animation State Priority Logic
    if (this.currentAction === 'attack01') {
      if (this.playAnimation(deltaTime, 12, 17, false)) this.currentAction = 'idle';
    } else if (this.currentAction === 'attack02') {
      if (this.playAnimation(deltaTime, 18, 29, false)) this.currentAction = 'idle';
    } else if (this.currentAction === 'hurt') {
      if (this.playAnimation(deltaTime, 30, 33, false)) this.currentAction = 'idle';
    } else if (distanceRemaining > 0) {
      this.currentAction = 'walk';
      this.playAnimation(deltaTime, 6, 11, true); // Frames 7-12
    } else {
      this.currentAction = 'idle';
      this.playAnimation(deltaTime, 0, 5, true); // Frames 1-6
    }
  }

  public override pursue(targetPosition: Vector2): void {
    // Only pursue if not locked in an animation
    if (this.currentAction === 'hurt' || this.currentAction === 'death') {
      return;
    }
    // Set destination to player's tile
    this.destinationPosition.set(Math.round(targetPosition.x), Math.round(targetPosition.y));
  }

  private playAnimation(deltaTime: number, startFrame: number, endFrame: number, loop: boolean): boolean {
    this.frameTimer += (deltaTime / 1000);
    let currentIdx: number = Math.floor(this.sprite.x / 100);

    // Reset frame if state changed
    if (currentIdx < startFrame || currentIdx > endFrame) {
      currentIdx = startFrame;
      this.sprite.x = currentIdx * 100;
    }

    if (this.frameTimer >= this.frameDuration) {
      this.frameTimer = 0;
      if (currentIdx < endFrame) {
        currentIdx += 1;
        this.sprite.x = currentIdx * 100;
      } else if (loop) {
        currentIdx = startFrame;
        this.sprite.x = currentIdx * 100;
      } else {
        return true; // Animation finished
      }
    }
    return false;
  }

  public override render(ctx: CanvasRenderingContext2D): void {
    const ts: number = 16;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      this.sprite.image,
      this.sprite.x, 0,
      100, 100,
      this.position.x * ts, this.position.y * ts,
      ts, ts
    );
    super.render(ctx);
  }

  // Triggers for external events
  public triggerHurt(): void { this.currentAction = 'hurt'; this.frameTimer = 0; }
  public triggerDeath(): void { this.currentAction = 'death'; this.frameTimer = 0; }
  public triggerAttack01(): void { this.currentAction = 'attack01'; this.frameTimer = 0; }
}
