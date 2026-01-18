import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';
import type Equation from '../MathLogic/Equation.js';
import type Grid from '../Grid.js';

export default class Enemy extends LivingEntity {
  protected attackRange: number;

  protected activeEquation: Equation | null = null;

  protected speed: number;

  protected damage: number;

  protected grid: Grid | null = null;

  protected cachedPathTarget: Vector2 | null = null;

  protected recalculatePathTimer: number = 0;

  protected readonly pathRecalculateInterval: number = 0.3; // Recalculate path every 300ms

  protected freezeTimer: number = 0;

  public constructor(
    position: Vector2,
    velocity: Vector2,
    width: number,
    height: number,
    maxHealth: number,
    attackRange: number,
    speed: number,
    damage: number
  ) {
    super(position, velocity, width, height, maxHealth);
    this.attackRange = attackRange;
    this.speed = speed;
    this.damage = damage;
  }

  public setGrid(grid: Grid): void {
    this.grid = grid;
  }

  /**
   * Freezes the enemy for a specified duration
   * @param durationMs - Duration to freeze in milliseconds
   */
  public freeze(durationMs: number): void {
    this.freezeTimer = durationMs;
  }

  /**
   * Checks if the enemy is currently frozen
   * @returns True if the enemy is frozen
   */
  public isFrozen(): boolean {
    return this.freezeTimer > 0;
  }

  protected updateFreeze(deltaTime: number): void {
    if (this.freezeTimer > 0) {
      this.freezeTimer -= deltaTime;
      if (this.freezeTimer < 0) {
        this.freezeTimer = 0;
      }
    }
  }

  /**
   * BFS pathfinding to find the next step toward the player
   * Prefers tiles away from walls to avoid getting stuck
   * @param targetPosition - The target position to path towards
   * @returns The next position to move to
   */
  protected findPathAroundObstacle(targetPosition: Vector2): Vector2 {
    if (!this.grid) {
      return targetPosition;
    }

    const startX: number = Math.round(this.position.x);
    const startY: number = Math.round(this.position.y);
    const targetX: number = Math.round(targetPosition.x);
    const targetY: number = Math.round(targetPosition.y);

    // If already at target, stay put
    if (startX === targetX && startY === targetY) {
      return new Vector2(startX, startY);
    }

    // Check how many walls are adjacent to a tile (lower is better)
    const countAdjacentWalls = (x: number, y: number): number => {
      let count: number = 0;
      for (let dx: number = -1; dx <= 1; dx += 1) {
        for (let dy: number = -1; dy <= 1; dy += 1) {
          if (dx === 0 && dy === 0) {
            continue;
          }
          if (this.grid!.getCollision(x + dx, y + dy)) {
            count += 1;
          }
        }
      }
      return count;
    };

    // Don't allow movement into corners or tight spaces
    const isSafePosition = (x: number, y: number, maxWalls: number): boolean => {
      const wallCount: number = countAdjacentWalls(x, y);
      return wallCount <= maxWalls;
    };

    // Cardinal directions first (prioritize straight movement), then diagonals
    const neighbors: Array<{ dx: number; dy: number }> = [
      {dx: 1, dy: 0},
      {dx: -1, dy: 0},
      {dx: 0, dy: 1},
      {dx: 0, dy: -1},
      {dx: 1, dy: 1},
      {dx: 1, dy: -1},
      {dx: -1, dy: 1},
      {dx: -1, dy: -1}
    ];

    // Try pathfinding with increasingly relaxed constraints
    const foundPaths: Array<{ x: number; y: number; wallCount: number }> = [];
    const maxWallLimits: number[] = [1, 3, 5]; // Try strict first, then relaxed

    for (const maxWallLimit of maxWallLimits) {
      if (foundPaths.length > 0) {
        break; // Found a path, stop trying
      }

      // BFS to find shortest path, avoiding wall-adjacent tiles when possible
      type QueueItem = {
        x: number;
        y: number;
        path: Array<{ x: number; y: number }>;
        wallCount: number;
      };
      const queue: QueueItem[] = [];
      const visited: Set<string> = new Set<string>();

      queue.push({x: startX, y: startY, path: [], wallCount: 0});
      visited.add(`${startX},${startY}`);

      // BFS search (limit depth to avoid performance issues)
      let iterations: number = 0;
      const maxIterations: number = 300;

      while (queue.length > 0 && iterations < maxIterations) {
        iterations += 1;
        const current: QueueItem | undefined = queue.shift();
        if (!current) {
          break;
        }

        // Found the target
        if (current.x === targetX && current.y === targetY) {
          if (current.path.length > 0 && current.path[0]) {
            const firstStep: { x: number; y: number } = current.path[0];
            foundPaths.push({
              x: firstStep.x,
              y: firstStep.y,
              wallCount: countAdjacentWalls(firstStep.x, firstStep.y)
            });

            // Don't stop at first path - collect a few options
            if (foundPaths.length >= 3) {
              break;
            }
            continue;
          }
          return new Vector2(startX, startY);
        }

        // Explore neighbors
        for (const dir of neighbors) {
          const nextX: number = current.x + dir.dx;
          const nextY: number = current.y + dir.dy;
          const key: string = `${nextX},${nextY}`;

          // For diagonal moves, both cardinal directions must be clear
          let canMove: boolean = !this.grid.getCollision(nextX, nextY);
          if (canMove && (dir.dx !== 0 && dir.dy !== 0)) {
            // Diagonal move - check if we can move through
            const checkX: boolean = !this.grid.getCollision(current.x + dir.dx, current.y);
            const checkY: boolean = !this.grid.getCollision(current.x, current.y + dir.dy);
            canMove = checkX && checkY; // Both paths must be clear
          }

          // Only explore tiles that are not blocked and are safe (not corners)
          if (!visited.has(key) && canMove && isSafePosition(nextX, nextY, maxWallLimit)) {
            visited.add(key);
            const newPath: Array<{ x: number; y: number }> = [...current.path];
            if (newPath.length === 0) {
              newPath.push({x: nextX, y: nextY});
            }
            const wallCount: number = countAdjacentWalls(nextX, nextY);
            queue.push({x: nextX, y: nextY, path: newPath, wallCount: wallCount});
          }
        }
      }
    }

    // If found multiple paths, pick the one with fewest adjacent walls
    if (foundPaths.length > 0 && foundPaths[0]) {
      foundPaths.sort((
        a: { x: number; y: number; wallCount: number },
        b: { x: number; y: number; wallCount: number }
      ) => a.wallCount - b.wallCount);
      const bestPath: { x: number; y: number; wallCount: number } = foundPaths[0];
      return new Vector2(bestPath.x, bestPath.y);
    }

    // If no path found, pick best neighbor (prefer tiles with fewer adjacent walls)
    let bestNeighbor: { x: number; y: number } | null = null;
    let bestScore: number = Infinity;

    for (const dir of neighbors) {
      const nextX: number = startX + dir.dx;
      const nextY: number = startY + dir.dy;

      // For diagonal moves, both cardinal directions must be clear
      let canMove: boolean = !this.grid.getCollision(nextX, nextY);
      if (canMove && (dir.dx !== 0 && dir.dy !== 0)) {
        const checkX: boolean = !this.grid.getCollision(startX + dir.dx, startY);
        const checkY: boolean = !this.grid.getCollision(startX, startY + dir.dy);
        canMove = checkX && checkY;
      }

      // Consider all positions (even tight ones) as a last resort
      if (canMove) {
        const distance: number = Math.sqrt((targetX - nextX) ** 2 + (targetY - nextY) ** 2);
        const wallCount: number = countAdjacentWalls(nextX, nextY);
        // Score: distance + strong wall penalty
        const score: number = distance + (wallCount * 5);

        if (score < bestScore) {
          bestScore = score;
          bestNeighbor = {x: nextX, y: nextY};
        }
      }
    }

    if (bestNeighbor) {
      return new Vector2(bestNeighbor.x, bestNeighbor.y);
    }

    // Completely stuck, stay in place
    return new Vector2(startX, startY);
  }

  /**
   * Move towards target while checking for wall collisions
   * @param target - The target position to move towards
   * @param speed - The speed to move at
   * @returns The remaining distance to the target
   */
  protected moveTowardsWithCollision(target: Vector2, speed: number): number {
    if (!this.grid) {
      return this.moveTowards(target, speed);
    }

    const dx: number = target.x - this.position.x;
    const dy: number = target.y - this.position.y;
    const distance: number = Math.sqrt(dx * dx + dy * dy);

    if (distance <= speed || distance === 0) {
      this.position.set(target.x, target.y);
      return 0;
    }

    const moveX: number = (dx / distance) * speed;
    const moveY: number = (dy / distance) * speed;
    const nextX: number = this.position.x + moveX;
    const nextY: number = this.position.y + moveY;

    // Check if the tile we're moving into has collision
    const tileX: number = Math.floor(nextX);
    const tileY: number = Math.floor(nextY);

    if (this.grid.getCollision(tileX, tileY)) {
      // Hit a wall, stop at current tile
      return distance;
    }

    // Safe to move
    this.position.x = nextX;
    this.position.y = nextY;
    return distance;
  }


  /**
   * Updates the enemy state
   * @param _delta - Time elapsed since last frame (unused in base implementation)
   */
  // eslint-disable-next-line class-methods-use-this, @typescript-eslint/no-unused-vars
  public update(_delta: number): void {
    // Call the LivingEntity/Entity update to handle movement
  }

  /**
   * Validates a player's answer against the active equation
   * @param playerInput - The player's input to validate
   * @returns True if the answer is correct
   */
  public validateAnswer(playerInput: string): boolean {
    return this.activeEquation ? this.activeEquation.validateAnswer(playerInput) : false;
  }

  /**
   * Assigns an equation to this enemy
   * @param eq - The equation to assign
   */
  public assignEquation(eq: Equation): void {
    this.activeEquation = eq;
  }

  /**
   * Renders the enemy's equation text above it
   * @param ctx - The canvas rendering context
   */
  public override render(ctx: CanvasRenderingContext2D): void {
    // draws the equation text
    if (this.activeEquation && !this.isDead) {
      const tileSize: number = 16;
      ctx.fillStyle = 'white';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';

      ctx.fillText(
        this.activeEquation.getDisplayString(),
        this.position.x * tileSize + tileSize / 2,
        this.position.y * tileSize - 5
      );
    }
  }

  /**
   * Makes the enemy pursue a target position
   * @param targetPosition - The position to pursue
   */
  public pursue(targetPosition: Vector2): void {
    this.velocity.setDirectionFromTo(this.position, targetPosition);
    this.velocity.scaleInPlace(this.speed);
  }
}
