import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import { CollisionDetection } from '../CollisionDetection.js';
import Scene from './Scene.js';
import Player from '../Entities/Player.js';
import Enemy from '../Entities/Enemy.js';
import Arrow from '../Entities/Arrow.js';
import Spawner from '../Entities/Spawner.js';
import SkeletonArcher from '../Entities/SkeletonArcher.js';
import Skeleton from '../Entities/Skeleton.js';
import Blob from '../Entities/Blob.js';
import ArmoredSkeleton from '../Entities/ArmoredSkeleton.js';
import Grid from '../Grid.js';
import Floor1 from '../Scenes/TowerFloor1.js';
import EquationGenerator, { OPERATORS } from '../MathLogic/EquationGenerator.js';

export default class Level extends Scene {
  private player: Player | null;
  private grid: Grid;
  private floorData: Floor1;
  private keyListener: KeyListener;
  private enemies: Enemy[] = [];
  private arrows: Arrow[] = [];
  private spawner: Spawner;
  private spawnTimer: number = 0;
  private spawnInterval: number = 3000;
  private currentTime: number = 0;
  private heartImage: HTMLImageElement;

  public constructor(boardSize: Vector2) {
    super(boardSize);
    this.keyListener = new KeyListener();
    this.floorData = new Floor1();
    this.heartImage = CanvasRenderer.loadNewImage('assets/pixelHeart.png');

    this.grid = new Grid(
      this.floorData.getColumns(),
      this.floorData.getRows(),
      this.floorData.getCollisions()
    );

    const spawnGridPos: Vector2 = new Vector2(7, 8);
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
  }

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
            if (enemy.isInRange(this.player.getPosition()) && enemy.canAttack(this.currentTime)) {
              const arrow = enemy.fireArrow(this.player.getPosition(), this.currentTime);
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
        const playerAnswer = this.player.getCurrentInput();

        for (const enemy of this.enemies) {
          // Skip dead enemies to avoid checking their old equations
          if (enemy.isDead) continue;

          if (enemy.validateAnswer(playerAnswer)) {
            enemy.takeDamage(1);

            // Check if blob spawned children
            if (enemy instanceof Blob) {
              const childBlobs = enemy.getChildBlobs();
              for (const child of childBlobs) {
                child.setGrid(this.grid);
                const equation = EquationGenerator.generateEquation(1, OPERATORS);
                child.assignEquation(equation);
                this.enemies.push(child);
              }
            }

            // Generate new equation if enemy is still alive (ArmoredSkeleton has multiple lives)
            if (!enemy.isDead) {
              const newEquation = EquationGenerator.generateEquation(1, OPERATORS);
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
          const tip = arrow.getTipPosition();
          const playerPos = this.player.getPosition();
          const playerRadius = 0.3; // ~0.3 tile radius

          if (CollisionDetection.checkCircleCollision(tip, 0.12, playerPos, playerRadius)) {
            // Calculate knockback direction (away from arrow)
            const knockbackDir = new Vector2(
              playerPos.x - tip.x,
              playerPos.y - tip.y
            );
            const distance = Math.sqrt(knockbackDir.x * knockbackDir.x + knockbackDir.y * knockbackDir.y);
            if (distance > 0) {
              knockbackDir.x /= distance;
              knockbackDir.y /= distance;
            }

            this.player.takeDamage(arrow.getDamage());
            this.player.applyKnockback(knockbackDir, 1.6);
            this.player.playHurtAnimation();
            arrow.deactivate('player');
          }
        }
      }

      // Check enemy collision with player (using enemy's actual size)
      for (const enemy of this.enemies) {
        if (!enemy.isDead && this.player) {
          const enemyPos = enemy.getPosition();
          const playerPos = this.player.getPosition();
          const enemyRadius = 0.4; // Smaller radius based on enemy size
          const playerRadius = 0.3;

          if (CollisionDetection.checkCircleCollision(enemyPos, enemyRadius, playerPos, playerRadius)) {
            // Calculate knockback direction (away from enemy)
            const knockbackDir = new Vector2(
              playerPos.x - enemyPos.x,
              playerPos.y - enemyPos.y
            );
            const distance = Math.sqrt(knockbackDir.x * knockbackDir.x + knockbackDir.y * knockbackDir.y);
            if (distance > 0) {
              knockbackDir.x /= distance;
              knockbackDir.y /= distance;
            }

            this.player.takeDamage(1);
            this.player.applyKnockback(knockbackDir, 2.0);
            this.player.playHurtAnimation();
            enemy.freeze(3000);
          }
        }
      }

      this.arrows = this.arrows.filter(arrow => !arrow.shouldRemove());
    }
  }

  public override render(canvas: HTMLCanvasElement): void {
    const ctx: CanvasRenderingContext2D = canvas.getContext('2d') as CanvasRenderingContext2D;
    ctx.imageSmoothingEnabled = false;

    const renderW: number = this.grid.getWidth();
    const renderH: number = this.grid.getHeight();

    ctx.drawImage(this.floorData.getBackground(), 0, 0, renderW, renderH);

    for (const enemy of this.enemies) {
      enemy.render(ctx);
    }

    for (const arrow of this.arrows) {
      arrow.render(ctx);
    }

    if (this.player) {
      this.player.render(ctx);
    }

    // Draw spawn buttons for playtesting
    this.drawSpawnButtons(ctx, canvas);

    // Draw hearts
    this.drawHearts(ctx);

    // ctx.drawImage(this.floorData.getForeground(), 0, 0, renderW, renderH);
  }

  private drawHearts(ctx: CanvasRenderingContext2D): void {
    if (!this.player) return;

    const heartSize = 24; // Size of each heart in pixels
    const heartSpacing = 4; // Spacing between hearts
    const startX = 10; // Starting X position from left
    const startY = 10; // Starting Y position from top
    const currentHealth = Math.max(0, this.player.getCurrentHealth());
    const maxHealth = this.player.getMaxHealth();

    // Draw hearts based on current health
    for (let i = 0; i < maxHealth; i++) {
      const x = startX + (i * (heartSize + heartSpacing));
      const y = startY;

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

  private drawSpawnButtons(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement): void {
    const buttonWidth = 100;
    const buttonHeight = 30;
    const padding = 10;
    // Use the actual canvas width directly
    const startX = 608 - buttonWidth - padding; // Hardcode canvas width
    const startY = padding;

    const buttons = [
      { name: 'Skeleton', color: '#8B4513' },
      { name: 'Blob', color: '#32CD32' },
      { name: 'Archer', color: '#4169E1' },
      { name: 'Armored', color: '#696969' }
    ];

    buttons.forEach((button, index) => {
      const y = startY + (index * (buttonHeight + padding));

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
    if (!this.player) return;

    // Spawn near player position
    const spawnPos = new Vector2(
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
    }

    if (enemy) {
      enemy.setGrid(this.grid);
      const equation = EquationGenerator.generateEquation(1, OPERATORS);
      enemy.assignEquation(equation);
      this.enemies.push(enemy);
    }
  }

  public handleCanvasClick(x: number, y: number, canvasWidth: number): void {
    const buttonWidth = 100;
    const buttonHeight = 30;
    const padding = 10;
    const startX = canvasWidth - buttonWidth - padding;
    let startY = padding;

    const buttons = ['Skeleton', 'Blob', 'Archer', 'Armored'];

    console.log('Click detected at:', x, y, 'Canvas width:', canvasWidth);

    buttons.forEach((buttonName, index) => {
      const buttonY = startY + (index * (buttonHeight + padding));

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
    const separationDistance = 1.8; // Minimum distance between enemies (increased by 200%)

    for (let i = 0; i < this.enemies.length; i++) {
      for (let j = i + 1; j < this.enemies.length; j++) {
        const enemy1 = this.enemies[i];
        const enemy2 = this.enemies[j];

        // Skip if enemies don't exist or are dead
        if (!enemy1 || !enemy2 || enemy1.isDead || enemy2.isDead) continue;

        const pos1 = enemy1.getPosition();
        const pos2 = enemy2.getPosition();

        const dx = pos2.x - pos1.x;
        const dy = pos2.y - pos1.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // If enemies are too close, push them apart
        if (distance < separationDistance && distance > 0) {
          const overlap = separationDistance - distance;
          const pushX = (dx / distance) * overlap * 0.5;
          const pushY = (dy / distance) * overlap * 0.5;

          // Push both enemies away from each other by modifying position directly
          pos1.x -= pushX;
          pos1.y -= pushY;
          pos2.x += pushX;
          pos2.y += pushY;
        }
      }
    }
  }

  public override processInput(): void {}
  public override getNextScene(): Scene | null { return null; }
}
