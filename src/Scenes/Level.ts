import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import { CollisionDetection } from '../CollisionDetection.js';
import Scene from './Scene.js';
import SceneLose from './SceneLose.js';
import SceneWin from './SceneWin.js';
import Player from '../Entities/Player.js';
import Enemy from '../Entities/Enemy.js';
import Arrow from '../Entities/Arrow.js';
import SkeletonArcher from '../Entities/SkeletonArcher.js';
import Skeleton from '../Entities/Skeleton.js';
import Blob from '../Entities/Blob.js';
import ArmoredSkeleton from '../Entities/ArmoredSkeleton.js';
import Boss from '../Entities/Boss.js';
import AttackEffect from '../Entities/AttackEffect.js';
import Chest from '../Entities/Chest.js';
import Door from '../Entities/Door.js';
import Grid from '../Grid.js';
import FloorData from '../Scenes/FloorData.js';
import Floor1 from '../Scenes/TowerFloor1.js';
import Floor2 from '../Scenes/TowerFloor2.js';
import Floor3 from '../Scenes/TowerFloor3.js';
import EquationGenerator, { OPERATORS } from '../MathLogic/EquationGenerator.js';
import DrawingCanvas from '../DrawingCanvas/DrawingCanvas.js';
import InputMode from '../InputMode.js';

export default class Level extends Scene {
  private player: Player | null;

  private grid: Grid;

  private floorData: FloorData;

  private floorNumber: number;

  private keyListener: KeyListener;

  private enemies: Enemy[] = [];

  private arrows: Arrow[] = [];

  private attackEffects: AttackEffect[] = [];

  private currentTime: number = 0;

  private heartImage: HTMLImageElement;

  private keyImage: HTMLImageElement;

  private keyOutlineImage: HTMLImageElement;

  private chest: Chest;

  private door: Door;

  private bossArmoredSpawned: boolean = false;

  private debugSkipLevel: boolean = false;

  private drawingCanvas: DrawingCanvas | null = null;

  private static readonly DEBUG_MODE: boolean = true; // Set to false before release

  public constructor(boardSize: Vector2, floorNumber: number = 1) {
    super(boardSize);
    this.floorNumber = floorNumber;
    this.keyListener = new KeyListener();

    // Load floor data based on floor number
    if (floorNumber === 4) {
      this.floorData = new Floor2();
    } else if (floorNumber === 3) {
      this.floorData = new Floor1();
    } else if (floorNumber === 2) {
      this.floorData = new Floor3();
    } else {
      this.floorData = new Floor2();
    }

    this.heartImage = CanvasRenderer.loadNewImage('assets/ui/pixelHeart.png');
    this.keyImage = CanvasRenderer.loadNewImage('assets/ui/Key.png');
    this.keyOutlineImage = CanvasRenderer.loadNewImage('assets/ui/KeyOutline.png');

    this.grid = new Grid(
      this.floorData.getColumns(),
      this.floorData.getRows(),
      this.floorData.getCollisions()
    );

    // Set spawn position based on floor
    let spawnGridPos: Vector2;
    let chestPos: Vector2;
    let doorPos: Vector2;
    if (floorNumber === 4) { // Floor2
      spawnGridPos = new Vector2(19, 14);
      chestPos = new Vector2(-10, -10);
      doorPos = new Vector2(-10, 0);
    } else if (floorNumber === 3) { // Floor1
      spawnGridPos = new Vector2(18.5, 22.5);
      chestPos = new Vector2(31.7, 13);
      doorPos = new Vector2(26.5, 5.5);
    } else if (floorNumber === 2) { // Floor3
      spawnGridPos = new Vector2(19, 14);
      chestPos = new Vector2(28, 10);
      doorPos = new Vector2(10.5, 5.5);
    } else { // Floor2 (again)
      spawnGridPos = new Vector2(19, 14);
      chestPos = new Vector2(10, 10);
      doorPos = new Vector2(18.5, 5);
    }


    this.player = new Player(
      this.grid,
      spawnGridPos,
      new Vector2(0, 0),
      3,
      4,
      this.keyListener
    );

    // Place chest on the map
    this.chest = new Chest(chestPos);
    this.door = new Door(doorPos);

    // Spawn initial enemies based on floor
    this.spawnInitialEnemies();
  }

  /**
   * Spawns initial enemies based on the current floor
   */
  private spawnInitialEnemies(): void {
    if (this.floorNumber === 1) {
      // Level 1: 1 slimes
      this.spawnEnemy('Blob', new Vector2(10, 12));
    }
    if (this.floorNumber === 3) {
      // Level 2: 2 slimes
      this.spawnEnemy('Blob', new Vector2(10, 12));
      this.spawnEnemy('Blob', new Vector2(25, 10));
    } else if (this.floorNumber === 2) {
      // Level 3: 2 skeletons, 2 archers, 1 armored
      this.spawnEnemy('Skeleton', new Vector2(7, 9));
      this.spawnEnemy('Skeleton', new Vector2(30, 9));
      this.spawnEnemy('Archer', new Vector2(7, 19));
      this.spawnEnemy('Archer', new Vector2(30, 19));
      this.spawnEnemy('Armored', new Vector2(19, 8));
    } else if (this.floorNumber === 4) {
      // Level 3: Boss only
      this.spawnEnemy('Boss', new Vector2(19, 12));
    }
  }

  /**
   * Spawns an enemy at a specific position
   */
  private spawnEnemy(enemyType: string, position: Vector2): void {
    let enemy: Enemy | null = null;

    switch (enemyType) {
      case 'Skeleton':
        enemy = new Skeleton(position);
        break;
      case 'Blob':
        enemy = new Blob(position);
        break;
      case 'Archer':
        enemy = new SkeletonArcher(position);
        break;
      case 'Armored':
        enemy = new ArmoredSkeleton(position);
        break;
      case 'Boss':
        enemy = new Boss(position);
        break;
    }

    if (enemy) {
      enemy.setGrid(this.grid);
      const equation: import('../MathLogic/Equation.js').default = EquationGenerator.generateEquation(
        1,
        OPERATORS
      );
      enemy.assignEquation(equation);
      this.enemies.push(enemy);
    }
  }

  /**
   * Checks if all enemies are dead
   * @returns True if all enemies are dead
   */
  private areAllEnemiesDead(): boolean {
    return this.enemies.every((enemy: Enemy) => enemy.isDead);
  }

  /**
   * Updates the level state including player, enemies, and arrows
   * @param delta - Time elapsed since last frame in milliseconds
   */
  public override update(delta: number): void {
    this.currentTime += delta;

    if (this.player) {
      this.player.update(delta);

      for (const enemy of this.enemies) {
        enemy.update(delta);

        // Only pursue and attack if not dead
        if (!enemy.isDead) {
          enemy.pursue(this.player.getPosition());

          if (enemy instanceof SkeletonArcher) {
            if (
              enemy.isInRange(this.player.getPosition()) &&
              enemy.canAttack(this.currentTime)
            ) {
              const arrow: Arrow | null = enemy.fireArrow(
                this.player.getPosition(),
                this.currentTime
              );
              if (arrow) {
                arrow.setGrid(this.grid);
                this.arrows.push(arrow);
              }
            }
          }
        }
      }

      // Separate enemies that are overlapping
      this.separateOverlappingEnemies();

      // In drawing mode, auto-submit if current input matches any enemy's answer
      if (InputMode.isDrawing() && this.player.getCurrentInput().length > 0) {
        for (const enemy of this.enemies) {
          if (!enemy.isDead && enemy.validateAnswer(this.player.getCurrentInput())) {
            this.player.submitAnswer();
            break;
          }
        }
      }

      // Check if player submitted an answer
      if (this.player.wasAnswerSubmitted()) {
        const playerAnswer: string = this.player.getCurrentInput();

        for (const enemy of this.enemies) {
          // Skip dead enemies to avoid checking their old equations
          if (enemy.isDead) {
            continue;
          }

          if (enemy.validateAnswer(playerAnswer)) {
            // Create attack effect on the enemy
            const attackEffect: AttackEffect = new AttackEffect(enemy.getPosition());
            this.attackEffects.push(attackEffect);

            enemy.takeDamage(1);

            // Check if blob spawned children
            if (enemy instanceof Blob) {
              const childBlobs: Blob[] = enemy.getChildBlobs();
              for (const child of childBlobs) {
                child.setGrid(this.grid);
                const equation: import('../MathLogic/Equation.js').default = EquationGenerator.generateEquation(1, OPERATORS);
                child.assignEquation(equation);
                this.enemies.push(child);
              }
            }

            // Generate new equation if enemy is still alive (ArmoredSkeleton has multiple lives)
            if (!enemy.isDead) {
              const newEquation: import('../MathLogic/Equation.js').default = EquationGenerator.generateEquation(1, OPERATORS);
              enemy.assignEquation(newEquation);
            }
            break; // Only damage one enemy per answer
          }
        }

        this.player.clearInput();
        this.player.resetAnswerSubmitted();
      }

      for (const arrow of this.arrows) {
        arrow.update(delta);

        if (this.player && arrow.canCollide()) {
          // Use the arrow tip and a smaller circular hitbox around the player center
          const tip: Vector2 = arrow.getTipPosition();
          const playerPos: Vector2 = this.player.getPosition();
          const playerRadius: number = 0.3; // ~0.3 tile radius

          if (!this.player.isImmune() && CollisionDetection.checkCircleCollision(
            tip,
            0.12,
            playerPos,
            playerRadius
          )) {
            // Calculate knockback direction (away from arrow)
            const knockbackDir: Vector2 = new Vector2(
              playerPos.x - tip.x,
              playerPos.y - tip.y
            );
            const distance: number = Math.sqrt(
              knockbackDir.x * knockbackDir.x + knockbackDir.y * knockbackDir.y
            );
            if (distance > 0) {
              knockbackDir.x /= distance;
              knockbackDir.y /= distance;
            }

            this.player.takeDamage(arrow.getDamage());
            this.player.applyKnockback(knockbackDir, 1.6);
            this.player.playHurtAnimation();
            this.player.grantImmunity();
            arrow.deactivate('player');

            // Freeze the archer that fired this arrow
            const sourceEnemy: Enemy | null = arrow.getSourceEnemy();
            if (sourceEnemy && sourceEnemy instanceof SkeletonArcher) {
              sourceEnemy.freeze(3000);
            }
          }
        }
      }

      // Check enemy collision with player (using enemy's actual size)
      for (const enemy of this.enemies) {
        if (!enemy.isDead && this.player && !this.player.isImmune()) {
          const enemyPos: Vector2 = enemy.getPosition();
          const playerPos: Vector2 = this.player.getPosition();
          const enemyRadius: number = 0.4; // Smaller radius based on enemy size
          const playerRadius: number = 0.3;

          if (CollisionDetection.checkCircleCollision(
            enemyPos,
            enemyRadius,
            playerPos,
            playerRadius
          )) {
            // Calculate knockback direction (away from enemy)
            const knockbackDir: Vector2 = new Vector2(
              playerPos.x - enemyPos.x,
              playerPos.y - enemyPos.y
            );
            const distance: number = Math.sqrt(
              knockbackDir.x * knockbackDir.x + knockbackDir.y * knockbackDir.y
            );
            if (distance > 0) {
              knockbackDir.x /= distance;
              knockbackDir.y /= distance;
            }

            // Trigger attack animation for melee enemies (not SkeletonArcher)
            if (
              enemy instanceof Skeleton ||
              enemy instanceof ArmoredSkeleton ||
              enemy instanceof Boss
            ) {
              enemy.triggerAttack();
            } else if (enemy instanceof Blob) {
              enemy.triggerAttack02();
            }

            this.player.takeDamage(1);
            this.player.applyKnockback(knockbackDir, 2.0);
            this.player.playHurtAnimation();
            this.player.grantImmunity();
            enemy.freeze(3000);
          }
        }
      }

      this.arrows = this.arrows.filter((arrow: Arrow) => !arrow.shouldRemove());

      // Update attack effects
      for (const effect of this.attackEffects) {
        effect.update(delta);
      }
      this.attackEffects = this.attackEffects.filter(
        (effect: AttackEffect) => !effect.isDone()
      );

      // Check if boss is shaking screen and spawn armored skeletons (level 4 - boss level)
      if (this.floorNumber === 4 && !this.bossArmoredSpawned) {
        for (const enemy of this.enemies) {
          if (enemy instanceof Boss && enemy.isScreenShakeActive()) {
            this.spawnEnemy('Armored', new Vector2(15, 12));
            this.spawnEnemy('Armored', new Vector2(23, 12));
            this.bossArmoredSpawned = true;
            break;
          }
        }
      }

      // Update chest - can only open if all enemies are dead (levels 1 and 2)
      // Level 3 has no chest requirement
      const canOpenChest: boolean = this.floorNumber === 3 || this.areAllEnemiesDead();
      this.chest.update(delta, this.player, canOpenChest);

      // Update door
      this.door.update(this.player);
    }
  }

  /**
   * Renders the level including background, entities, and UI elements
   * @param canvas - The HTML canvas element
   */
  public override render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;
    ctx.imageSmoothingEnabled = false;

    const renderW: number = this.grid.getWidth();
    const renderH: number = this.grid.getHeight();

    // Check if any boss has screen shake active
    let shakeX: number = 0;
    let shakeY: number = 0;
    for (const enemy of this.enemies) {
      if (enemy instanceof Boss && enemy.isScreenShakeActive()) {
        const intensity: number = enemy.getScreenShakeIntensity();
        shakeX = (Math.random() - 0.5) * intensity * 2;
        shakeY = (Math.random() - 0.5) * intensity * 2;
        break;
      }
    }

    // Apply screen shake
    ctx.save();
    ctx.translate(shakeX, shakeY);

    ctx.drawImage(this.floorData.getBackground(), 0, 0, renderW, renderH);

    // Render chest
    this.chest.render(ctx, 16);

    for (const enemy of this.enemies) {
      enemy.render(ctx);
    }

    for (const arrow of this.arrows) {
      arrow.render(ctx);
    }

    // Render attack effects on top of enemies
    for (const effect of this.attackEffects) {
      effect.render(ctx);
    }

    if (this.player) {
      this.player.render(ctx);
    }

    // Draw hearts
    this.drawHearts(ctx);

    // Draw key indicator
    this.drawKeyIndicator(ctx);

    // Restore context (remove shake transform)
    ctx.restore();

    // Only draw foreground if it exists (e.g., not for Floor2)
    const fg: HTMLImageElement | null = this.floorData.getForeground();
    if (fg) {
      ctx.drawImage(fg, 0, 0, renderW, renderH);
    }

    // Initialize and render drawing canvas if in drawing mode
    if (InputMode.isDrawing()) {
      if (!this.drawingCanvas) {
        this.drawingCanvas = new DrawingCanvas(canvas);
        this.drawingCanvas.setSubmitCallback((digit: string) => {
          if (this.player) {
            this.player.appendDigit(digit);
          }
        });
        this.drawingCanvas.setBackspaceCallback(() => {
          if (this.player) {
            this.player.deleteLastDigit();
          }
        });
      }
      this.drawingCanvas.render();
    } else if (this.drawingCanvas) {
      // Hide the drawing canvas when not in drawing mode
      this.drawingCanvas.hide();
    }
  }

  /**
   * Handles mouse click events for the level
   * @param x - X coordinate in canvas space
   * @param y - Y coordinate in canvas space
   * @returns true if the click was handled
   */
  public handleClick(x: number, y: number): boolean {
    // Check if drawing canvas should handle the click (backspace button)
    if (InputMode.isDrawing() && this.drawingCanvas) {
      if (this.drawingCanvas.handleClick(x, y)) {
        return true;
      }
    }
    return false;
  }

  private drawHearts(ctx: CanvasRenderingContext2D): void {
    if (!this.player) {
      return;
    }

    const heartSize: number = 24; // Size of each heart in pixels
    const heartSpacing: number = 4; // Spacing between hearts
    const startX: number = 10; // Starting X position from left
    const startY: number = 10; // Starting Y position from top
    const currentHealth: number = Math.max(0, this.player.getCurrentHealth());
    const maxHealth: number = this.player.getMaxHealth();

    // Draw hearts based on current health
    for (let i: number = 0; i < maxHealth; i++) {
      const x: number = startX + (i * (heartSize + heartSpacing));
      const y: number = startY;

      if (i < currentHealth) {
        // Draw full heart
        ctx.drawImage(this.heartImage, x, y, heartSize, heartSize);
      } else {
        // Draw empty/gray heart
        ctx.globalAlpha = 0.3;
        ctx.drawImage(this.heartImage, x, y, heartSize, heartSize);
        ctx.globalAlpha = 1.0;
      }
    }
  }

  private drawKeyIndicator(ctx: CanvasRenderingContext2D): void {
    if (!this.player) {
      return;
    }

    const keySize: number = 54;
    const x: number = 1;
    const y: number = 38;

    if (this.player.hasCollectedKey()) {
      ctx.drawImage(this.keyImage, x, y, keySize, keySize);
    } else {
      ctx.drawImage(this.keyOutlineImage, x, y, keySize, keySize);
    }
  }

  /**
   * Separates overlapping enemies by pushing them slightly apart
   */
  private separateOverlappingEnemies(): void {
    const separationDistance: number = 1.8;

    for (let i: number = 0; i < this.enemies.length; i++) {
      for (let j: number = i + 1; j < this.enemies.length; j++) {
        const enemy1: Enemy | undefined = this.enemies[i];
        const enemy2: Enemy | undefined = this.enemies[j];

        // Skip if enemies don't exist or are dead
        if (!enemy1 || !enemy2 || enemy1.isDead || enemy2.isDead) {
          continue;
        }

        const pos1: Vector2 = enemy1.getPosition();
        const pos2: Vector2 = enemy2.getPosition();

        const dx: number = pos2.x - pos1.x;
        const dy: number = pos2.y - pos1.y;
        const distance: number = Math.sqrt(dx * dx + dy * dy);

        // If enemies are too close, push them apart
        if (distance < separationDistance && distance > 0) {
          const overlap: number = separationDistance - distance;
          const pushX: number = (dx / distance) * overlap * 0.5;
          const pushY: number = (dy / distance) * overlap * 0.5;

          // Push both enemies away from each other by modifying position directly
          pos1.x -= pushX;
          pos1.y -= pushY;
          pos2.x += pushX;
          pos2.y += pushY;
        }
      }
    }
  }

  /**
   * Processes input for the level
   * @param keyListener - The key listener (optional, uses internal if not provided)
   */
  public override processInput(): void {
    // Debug: Press N to skip to next level
    if (Level.DEBUG_MODE && this.keyListener.keyPressed(KeyListener.KEY_N)) {
      this.debugSkipLevel = true;
    }
  }

  /**
   * Gets the next scene
   * @returns SceneLose if player is dead, SceneWin if boss killed, next Level if door entered
   *   or debug skip, otherwise null
   */
  public override getNextScene(): Scene | null {
    if (this.player && this.player.getCurrentHealth() <= 0) {
      return new SceneLose(new Vector2(608, 448), this.floorNumber);
    }
    // Check if boss level is completed (floor 4 and all enemies dead)
    if (this.floorNumber === 4 && this.areAllEnemiesDead()) {
      return new SceneWin(this.boardSize);
    }
    // Debug skip level
    if (this.debugSkipLevel) {
      return new Level(this.boardSize, this.floorNumber + 1);
    }
    // Transition to next floor when player enters door with key
    if (this.door.hasPlayerEntered()) {
      return new Level(this.boardSize, this.floorNumber + 1);
    }
    return null;
  }
}
