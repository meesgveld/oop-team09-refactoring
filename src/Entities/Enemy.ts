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

  public freeze(durationMs: number): void {
    this.freezeTimer = durationMs;
  }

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
   */
  protected findPathAroundObstacle(targetPosition: Vector2): Vector2 {
    if (!this.grid) return targetPosition;

    const startX = Math.round(this.position.x);
    const startY = Math.round(this.position.y);
    const targetX = Math.round(targetPosition.x);
    const targetY = Math.round(targetPosition.y);

    // If already at target, stay put
    if (startX === targetX && startY === targetY) {
      return new Vector2(startX, startY);
    }

    // Check how many walls are adjacent to a tile (lower is better)
    const countAdjacentWalls = (x: number, y: number): number => {
      let count = 0;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          if (dx === 0 && dy === 0) continue;
          if (this.grid!.getCollision(x + dx, y + dy)) {
            count++;
          }
        }
      }
      return count;
    };

    // Don't allow movement into corners or tight spaces
    const isSafePosition = (x: number, y: number, maxWalls: number): boolean => {
      const wallCount = countAdjacentWalls(x, y);
      return wallCount <= maxWalls;
    };

    // Cardinal directions first (prioritize straight movement), then diagonals
    const neighbors = [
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
    let foundPaths: Array<{x: number, y: number, wallCount: number}> = [];
    const maxWallLimits = [1, 3, 5]; // Try strict first, then relaxed

    for (const maxWallLimit of maxWallLimits) {
      if (foundPaths.length > 0) break; // Found a path, stop trying

      // BFS to find shortest path, avoiding wall-adjacent tiles when possible
      const queue: Array<{x: number, y: number, path: Array<{x: number, y: number}>, wallCount: number}> = [];
      const visited = new Set<string>();

      queue.push({x: startX, y: startY, path: [], wallCount: 0});
      visited.add(`${startX},${startY}`);

      // BFS search (limit depth to avoid performance issues)
      let iterations = 0;
      const maxIterations = 300;

      while (queue.length > 0 && iterations < maxIterations) {
        iterations++;
        const current = queue.shift();
        if (!current) break;

        // Found the target
        if (current.x === targetX && current.y === targetY) {
          if (current.path.length > 0 && current.path[0]) {
            const firstStep = current.path[0];
            foundPaths.push({x: firstStep.x, y: firstStep.y, wallCount: countAdjacentWalls(firstStep.x, firstStep.y)});

            // Don't stop at first path - collect a few options
            if (foundPaths.length >= 3) break;
            continue;
          }
          return new Vector2(startX, startY);
        }

        // Explore neighbors
        for (const dir of neighbors) {
          const nextX = current.x + dir.dx;
          const nextY = current.y + dir.dy;
          const key = `${nextX},${nextY}`;

          // For diagonal moves, both cardinal directions must be clear
          let canMove = !this.grid.getCollision(nextX, nextY);
          if (canMove && (dir.dx !== 0 && dir.dy !== 0)) {
            // Diagonal move - check if we can move through
            const checkX = !this.grid.getCollision(current.x + dir.dx, current.y);
            const checkY = !this.grid.getCollision(current.x, current.y + dir.dy);
            canMove = checkX && checkY; // Both paths must be clear
          }

          // Only explore tiles that are not blocked and are safe (not corners)
          if (!visited.has(key) && canMove && isSafePosition(nextX, nextY, maxWallLimit)) {
            visited.add(key);
            const newPath = [...current.path];
            if (newPath.length === 0) {
              newPath.push({x: nextX, y: nextY});
            }
            const wallCount = countAdjacentWalls(nextX, nextY);
            queue.push({x: nextX, y: nextY, path: newPath, wallCount: wallCount});
          }
        }
      }
    }

    // If found multiple paths, pick the one with fewest adjacent walls
    if (foundPaths.length > 0 && foundPaths[0]) {
      foundPaths.sort((a, b) => a.wallCount - b.wallCount);
      const bestPath = foundPaths[0];
      return new Vector2(bestPath.x, bestPath.y);
    }

    // If no path found, pick best neighbor (prefer tiles with fewer adjacent walls)
    let bestNeighbor = null;
    let bestScore = Infinity;

    for (const dir of neighbors) {
      const nextX = startX + dir.dx;
      const nextY = startY + dir.dy;

      // For diagonal moves, both cardinal directions must be clear
      let canMove = !this.grid.getCollision(nextX, nextY);
      if (canMove && (dir.dx !== 0 && dir.dy !== 0)) {
        const checkX = !this.grid.getCollision(startX + dir.dx, startY);
        const checkY = !this.grid.getCollision(startX, startY + dir.dy);
        canMove = checkX && checkY;
      }

      // Consider all positions (even tight ones) as a last resort
      if (canMove) {
        const distance = Math.sqrt((targetX - nextX) ** 2 + (targetY - nextY) ** 2);
        const wallCount = countAdjacentWalls(nextX, nextY);
        // Score: distance + strong wall penalty
        const score = distance + (wallCount * 5);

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

    const moveX = (dx / distance) * speed;
    const moveY = (dy / distance) * speed;
    const nextX = this.position.x + moveX;
    const nextY = this.position.y + moveY;

    // Check if the tile we're moving into has collision
    const tileX = Math.floor(nextX);
    const tileY = Math.floor(nextY);

    if (this.grid.getCollision(tileX, tileY)) {
      // Hit a wall, stop at current tile
      return distance;
    }

    // Safe to move
    this.position.x = nextX;
    this.position.y = nextY;
    return distance;
  }


  public update(delta: number): void {
    // Call the LivingEntity/Entity update to handle movement
  }

  public validateAnswer(playerInput: string): boolean {
    return this.activeEquation ? this.activeEquation.validateAnswer(playerInput) : false;
  }

  public assignEquation(eq: Equation): void {
    this.activeEquation = eq;
  }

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

  // Added this method so Blob.ts can use it
  public pursue(targetPosition: Vector2): void {
    this.velocity.setDirectionFromTo(this.position, targetPosition);
    this.velocity.scaleInPlace(this.speed);
  }
}
