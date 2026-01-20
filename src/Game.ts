export default abstract class Game {
  public static readonly STATE_IDLE: number = 0;

  public static readonly STATE_STARTING: number = 1;

  public static readonly STATE_RUNNING: number = 2;

  public static readonly STATE_STOPPING: number = 3;

  public static readonly NORMAL_MODE: number = 0;

  public static readonly PLAY_CATCH_UP: number = 1;

  protected canvas: HTMLCanvasElement;

  protected ctx: CanvasRenderingContext2D;

  private mode: number;

  private state: number;

  private previousElapsed: number = 0;

  private gameStart: number = 0;

  private frameEnd: number = 0;

  public gameTime: number = 0;

  public frameCount: number = 0;

  public fps: number = 0;

  public load: number = 0;

  public constructor(canvas: HTMLCanvasElement, mode: number = Game.NORMAL_MODE) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

    this.resize();

    this.state = Game.STATE_IDLE;
    this.mode = mode;
  }

  /**
   * Adjusts the internal drawing resolution to match the window size.
   * This ensures that 1 unit in code equals 1 pixel on the screen.
   */
  private resize(): void {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  public abstract processInput(): void;
  public abstract update(delta: number): boolean;
  public abstract render(): void;

  /**
   * Starts the game loop if the game is currently idle.
   */
  public start(): void {
    if (this.state === Game.STATE_IDLE) {
      this.state = Game.STATE_STARTING;
      this.gameStart = performance.now();
      this.frameEnd = this.gameStart;
      this.previousElapsed = this.gameStart;
      this.gameTime = 0;
      this.frameCount = 0;
      requestAnimationFrame(this.step.bind(this));
    }
  }

  /**
   * Stops the game by setting its state to stopping.
   */
  public stop(): void {
    this.state = Game.STATE_STOPPING;
  }

  /**
   * Checks if the game is currently in the specified state.
   * @param state - The state to check against the current game state.
   * @returns True if the game is in the specified state, otherwise false.
   */
  public isInState(state: number): boolean {
    return this.state === state;
  }

  private step(timestamp: number): void {
    if (this.isInState(Game.STATE_STARTING)) {
      this.state = Game.STATE_RUNNING;
    }

    this.processInput();

    let shouldStop: boolean = false;
    if (this.mode === Game.PLAY_CATCH_UP) {
      const step: number = 1;
      while (this.previousElapsed < timestamp && !shouldStop) {
        shouldStop = !this.update(step);
        this.previousElapsed += step;
      }
    } else {
      const elapsed: number = timestamp - this.previousElapsed;
      shouldStop = !this.update(elapsed);
      this.previousElapsed = timestamp;
    }

    // Clear the entire canvas before drawing the next frame
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.render();

    if (!shouldStop || this.isInState(Game.STATE_STOPPING)) {
      requestAnimationFrame(this.step.bind(this));
    } else {
      this.state = Game.STATE_IDLE;
    }

    const now: number = performance.now();
    const frameTime: number = now - this.frameEnd;
    this.fps = Math.round(1000 / frameTime);
    this.frameEnd = now;
    this.gameTime = now - this.gameStart;
    this.frameCount += 1;
  }
}
