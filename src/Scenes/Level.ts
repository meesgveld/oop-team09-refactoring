import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import { CollisionDetection } from '../CollisionDetection.js';
import Scene from './Scene.js';
import SceneLose from './SceneLose.js';
import Player from '../Entities/Player.js';
import Enemy from '../Entities/Enemy.js';
import Arrow from '../Entities/Arrow.js';
import Spawner from '../Entities/Spawner.js';
import SkeletonArcher from '../Entities/SkeletonArcher.js';
import Skeleton from '../Entities/Skeleton.js';
import Blob from '../Entities/Blob.js';
import ArmoredSkeleton from '../Entities/ArmoredSkeleton.js';
import Boss from '../Entities/Boss.js';
import PriestAttackEffect from '../Entities/PriestAttackEffect.js';
import Chest from '../Entities/Chest.js';
import Grid from '../Grid.js';
import Floor1 from '../Scenes/TowerFloor1.js';
import Floor2 from '../Scenes/TowerFloor2.js';
import EquationGenerator, { OPERATORS } from '../MathLogic/EquationGenerator.js';

interface FloorData {
  getColumns(): number;
  getRows(): number;
  getCollisions(): number[];
  getBackground(): HTMLImageElement;
}

export default class Level extends Scene {
  private player: Player | null;

  private grid: Grid;

  private floorData: FloorData;

  private floorNumber: number;

  private keyListener: KeyListener;

  private enemies: Enemy[] = [];

  private arrows: Arrow[] = [];

  private attackEffects: PriestAttackEffect[] = [];

  private spawner: Spawner;

  private spawnTimer: number = 0;

  private spawnInterval: number = 3000;

  private currentTime: number = 0;

  private heartImage: HTMLImageElement;

  private chest: Chest;

  public constructor(boardSize: Vector2, floorNumber: number = 1) {
    super(boardSize);
    this.floorNumber = floorNumber;
    this.keyListener = new KeyListener();
    
    // Load floor data based on floor number
    if (floorNumber === 2) {
      this.floorData = new Floor2();
    } else {
      this.floorData = new Floor1();
    }
    
    this.heartImage = CanvasRenderer.loadNewImage('assets/pixelHeart.png');

    this.grid = new Grid(
      this.floorData.getColumns(),
      this.floorData.getRows(),
      this.floorData.getCollisions()
    );

    // Set spawn position based on floor
    let spawnGridPos: Vector2;
    let chestPos: Vector2;
    if (floorNumber === 2) {
      spawnGridPos = new Vector2(19, 14);
      chestPos = new Vector2(28, 10);
    } else {
      spawnGridPos = new Vector2(18.5, 22.5);
      chestPos = new Vector2(31.7, 13);
    }
    
    const worldSize: Vector2 = new Vector2(this.floorData.getColumns(), this.floorData.getRows());

    this.player = new Player(
      this.grid,
      spawnGridPos,
      new Vector2(0, 0),
      boardSize,
      3,
      4,
      this.keyListener
    );

    this.spawner = new Spawner(
      this.spawnInterval,
      10,
      this.keyListener,
      spawnGridPos,
      worldSize,
      this.grid
    );

    // Place chest on the map
    this.chest = new Chest(chestPos);
  }

  /**
   * Updates the level state including player, enemies, and arrows
   * @param delta - Time elapsed since last frame in milliseconds
   */
  public override update(delta: number): void {
    this.currentTime += delta;

    if (this.player) {
      this.player.update(delta);

      // DISABLED FOR PLAYTESTING - Use buttons to spawn manually
      // this.spawnTimer += delta;
      // if (this.spawnTimer >= this.spawnInterval) {
      //   this.spawnTimer = 0;
      //   const enemy = this.spawner.spawnRandomEnemy(this.player);
      //   if (enemy) {
      //     enemy.setGrid(this.grid);
      //     const equation = EquationGenerator.generateEquation(1, OPERATORS);
      //     enemy.assignEquation(equation);
      //     this.enemies.push(enemy);
      //   }
      // }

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
            const attackEffect: PriestAttackEffect = new PriestAttackEffect(enemy.getPosition());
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
        (effect: PriestAttackEffect) => !effect.isDone()
      );

      // Update chest
      this.chest.update(delta, this.player);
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

    // Draw spawn buttons for playtesting
    this.drawSpawnButtons(ctx);

    // Draw hearts
    this.drawHearts(ctx);

    // Restore context (remove shake transform)
    ctx.restore();

    // ctx.drawImage(this.floorData.getForeground(), 0, 0, renderW, renderH);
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

  // eslint-disable-next-line class-methods-use-this
  private drawSpawnButtons(ctx: CanvasRenderingContext2D): void {
    const buttonWidth: number = 100;
    const buttonHeight: number = 30;
    const padding: number = 10;
    // Use the actual canvas width directly
    const startX: number = 608 - buttonWidth - padding; // Hardcode canvas width
    const startY: number = padding;

    const buttons: Array<{ name: string; color: string }> = [
      { name: 'Skeleton', color: '#8B4513' },
      { name: 'Blob', color: '#32CD32' },
      { name: 'Archer', color: '#4169E1' },
      { name: 'Armored', color: '#696969' },
      { name: 'Boss', color: '#8B008B' }
    ];

    buttons.forEach((button: { name: string; color: string }, index: number) => {
      const y: number = startY + (index * (buttonHeight + padding));

      // Button background
      ctx.fillStyle = button.color;
      ctx.fillRect(startX, y, buttonWidth, buttonHeight);

      // Button border
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(startX, y, buttonWidth, buttonHeight);

      // Button text
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(button.name, startX + buttonWidth / 2, y + buttonHeight / 2);
    });
  }

  private spawnEnemyAtPlayer(enemyType: string): void {
    if (!this.player) {
      return;
    }

    // Spawn near player position
    const spawnPos: Vector2 = new Vector2(
      this.player.getPosition().x + (Math.random() * 6 - 3),
      this.player.getPosition().y + (Math.random() * 6 - 3)
    );

    let enemy: Enemy | null = null;

    switch (enemyType) {
      case 'Skeleton':
        enemy = new Skeleton(spawnPos);
        break;
      case 'Blob':
        enemy = new Blob(spawnPos);
        break;
      case 'Archer':
        enemy = new SkeletonArcher(spawnPos);
        break;
      case 'Armored':
        enemy = new ArmoredSkeleton(spawnPos);
        break;
      case 'Boss':
        enemy = new Boss(spawnPos);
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
   * Handles canvas click events for spawn buttons
   * @param x - X coordinate of click
   * @param y - Y coordinate of click
   * @param canvasWidth - Width of the canvas
   */
  public handleCanvasClick(x: number, y: number, canvasWidth: number): void {
    const buttonWidth: number = 100;
    const buttonHeight: number = 30;
    const padding: number = 10;
    const startX: number = canvasWidth - buttonWidth - padding;
    const startY: number = padding;

    const buttons: string[] = ['Skeleton', 'Blob', 'Archer', 'Armored', 'Boss'];

    console.log('Click detected at:', x, y, 'Canvas width:', canvasWidth);

    buttons.forEach((buttonName: string, index: number) => {
      const buttonY: number = startY + (index * (buttonHeight + padding));

      console.log(`Button ${buttonName}: x[${startX}-${startX + buttonWidth}] y[${buttonY}-${buttonY + buttonHeight}]`);

      if (x >= startX && x <= startX + buttonWidth &&
          y >= buttonY && y <= buttonY + buttonHeight) {
        console.log('Spawning:', buttonName);
        this.spawnEnemyAtPlayer(buttonName);
      }
    });
  }

  /**
   * Separates overlapping enemies by pushing them slightly apart
   */
  private separateOverlappingEnemies(): void {
    const separationDistance: number = 1.8; // Minimum distance between enemies (increased by 200%)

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
   * Processes input for the level (currently not implemented)
   */
  // eslint-disable-next-line class-methods-use-this
  public override processInput(): void {}

  /**
   * Gets the next scene
   * @returns SceneLose if player is dead, Level 2 if key collected on floor 1, otherwise null
   */
  public override getNextScene(): Scene | null {
    if (this.player && this.player.getCurrentHealth() <= 0) {
      return new SceneLose(new Vector2(608, 448));
    }
    // Transition to next floor when key is collected
    if (this.player && this.player.hasCollectedKey() && this.floorNumber === 1) {
      return new Level(this.boardSize, 2);
    }
    return null;
  }
}
