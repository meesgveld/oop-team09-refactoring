import Grid from '../Grid.js';
import Vector2 from '../Vector2.js';

type Direction = { dx: number; dy: number };
type PathCandidate = { x: number; y: number; wallCount: number };
type QueueItem = {
  x: number;
  y: number;
  firstStep: { x: number; y: number } | null;
};

/**
 * Handles BFS grid pathfinding around obstacles for game entities.
 */
export default class GridPathfinder {
  private static readonly DIRECTIONS: readonly Direction[] = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
    { dx: 1, dy: 1 },
    { dx: 1, dy: -1 },
    { dx: -1, dy: 1 },
    { dx: -1, dy: -1 }
  ];

  private static readonly MAX_WALL_LIMITS: readonly number[] = [1, 3, 5];

  private static readonly MAX_ITERATIONS: number = 300;

  private readonly grid: Grid;

  public constructor(grid: Grid) {
    this.grid = grid;
  }

  /**
   * Finds the next grid step from startPosition toward targetPosition,
   * preferring tiles away from walls to avoid getting stuck.
   * @param startPosition - Current position of the entity
   * @param targetPosition - Desired destination
   * @returns The next tile position to move toward
   */
  public findNextStep(startPosition: Vector2, targetPosition: Vector2): Vector2 {
    const startX: number = Math.round(startPosition.x);
    const startY: number = Math.round(startPosition.y);
    const targetX: number = Math.round(targetPosition.x);
    const targetY: number = Math.round(targetPosition.y);

    if (startX === targetX && startY === targetY) {
      return new Vector2(startX, startY);
    }

    const foundPaths: PathCandidate[] = this.searchPaths(startX, startY, targetX, targetY);
    if (foundPaths.length > 0) {
      return GridPathfinder.pickSafestPath(foundPaths);
    }

    return this.findFallbackNeighbor(startX, startY, targetX, targetY);
  }

  /**
   * Runs BFS with progressively relaxed wall-proximity limits.
   * @param startX - Starting grid X coordinate
   * @param startY - Starting grid Y coordinate
   * @param targetX - Target grid X coordinate
   * @param targetY - Target grid Y coordinate
   * @returns List of candidate first steps toward the target
   */
  private searchPaths(
    startX: number,
    startY: number,
    targetX: number,
    targetY: number
  ): PathCandidate[] {
    for (const maxWallLimit of GridPathfinder.MAX_WALL_LIMITS) {
      const candidates: PathCandidate[] = this.bfsSearch(
        startX,
        startY,
        targetX,
        targetY,
        maxWallLimit
      );
      if (candidates.length > 0) {
        return candidates;
      }
    }
    return [];
  }

  /**
   * Performs a bounded BFS search collecting up to 3 valid first steps.
   * @param startX - Starting grid X coordinate
   * @param startY - Starting grid Y coordinate
   * @param targetX - Target grid X coordinate
   * @param targetY - Target grid Y coordinate
   * @param maxWallLimit - Maximum allowed adjacent walls per tile
   * @returns Candidate first steps found within the wall limit
   */
  private bfsSearch(
    startX: number,
    startY: number,
    targetX: number,
    targetY: number,
    maxWallLimit: number
  ): PathCandidate[] {
    const foundPaths: PathCandidate[] = [];
    const queue: QueueItem[] = [{ x: startX, y: startY, firstStep: null }];
    const visited: Set<string> = new Set<string>([`${startX},${startY}`]);

    let iterations: number = 0;

    while (queue.length > 0 && iterations < GridPathfinder.MAX_ITERATIONS) {
      iterations += 1;
      const current: QueueItem | undefined = queue.shift();
      if (!current) {
        break;
      }

      if (current.x === targetX && current.y === targetY) {
        if (current.firstStep) {
          foundPaths.push({
            x: current.firstStep.x,
            y: current.firstStep.y,
            wallCount: this.countAdjacentWalls(current.firstStep.x, current.firstStep.y)
          });
          if (foundPaths.length >= 3) {
            break;
          }
          continue;
        }
        return [{ x: startX, y: startY, wallCount: 0 }];
      }

      for (const dir of GridPathfinder.DIRECTIONS) {
        const nextX: number = current.x + dir.dx;
        const nextY: number = current.y + dir.dy;
        const key: string = `${nextX},${nextY}`;

        if (
          !visited.has(key) &&
          this.canMoveTo(current.x, current.y, dir) &&
          this.isSafePosition(nextX, nextY, maxWallLimit)
        ) {
          visited.add(key);
          queue.push({
            x: nextX,
            y: nextY,
            firstStep: current.firstStep ?? { x: nextX, y: nextY }
          });
        }
      }
    }

    return foundPaths;
  }

  /**
   * Picks the candidate step with the fewest adjacent walls.
   * @param foundPaths - Candidate first steps found by BFS
   * @returns Best next tile position
   */
  private static pickSafestPath(foundPaths: PathCandidate[]): Vector2 {
    foundPaths.sort((a: PathCandidate, b: PathCandidate) => a.wallCount - b.wallCount);
    const best: PathCandidate = foundPaths[0]!;
    return new Vector2(best.x, best.y);
  }

  /**
   * Fallback when no full path is found: pick the closest passable neighbor
   * with a penalty for adjacent walls.
   * @param startX - Starting grid X coordinate
   * @param startY - Starting grid Y coordinate
   * @param targetX - Target grid X coordinate
   * @param targetY - Target grid Y coordinate
   * @returns Best passable neighboring tile, or current tile if stuck
   */
  private findFallbackNeighbor(
    startX: number,
    startY: number,
    targetX: number,
    targetY: number
  ): Vector2 {
    let bestNeighbor: { x: number; y: number } | null = null;
    let bestScore: number = Infinity;

    for (const dir of GridPathfinder.DIRECTIONS) {
      if (!this.canMoveTo(startX, startY, dir)) {
        continue;
      }

      const nextX: number = startX + dir.dx;
      const nextY: number = startY + dir.dy;
      const distance: number = Math.sqrt((targetX - nextX) ** 2 + (targetY - nextY) ** 2);
      const wallCount: number = this.countAdjacentWalls(nextX, nextY);
      const score: number = distance + (wallCount * 5);

      if (score < bestScore) {
        bestScore = score;
        bestNeighbor = { x: nextX, y: nextY };
      }
    }

    return bestNeighbor ? new Vector2(bestNeighbor.x, bestNeighbor.y) : new Vector2(startX, startY);
  }

  /**
   * Checks whether moving in the given direction is unobstructed,
   * preventing diagonal corner-cutting through walls.
   * @param fromX - Current X coordinate
   * @param fromY - Current Y coordinate
   * @param dir - Step direction to check
   * @returns True if the move is allowed
   */
  private canMoveTo(fromX: number, fromY: number, dir: Direction): boolean {
    const nextX: number = fromX + dir.dx;
    const nextY: number = fromY + dir.dy;

    if (this.grid.getCollision(nextX, nextY)) {
      return false;
    }

    if (dir.dx !== 0 && dir.dy !== 0) {
      const clearX: boolean = !this.grid.getCollision(fromX + dir.dx, fromY);
      const clearY: boolean = !this.grid.getCollision(fromX, fromY + dir.dy);
      return clearX && clearY;
    }

    return true;
  }

  /**
   * Counts solid walls in the 8 tiles surrounding (x, y).
   * @param x - Tile X coordinate
   * @param y - Tile Y coordinate
   * @returns Number of adjacent solid wall tiles
   */
  private countAdjacentWalls(x: number, y: number): number {
    let count: number = 0;
    for (let dx: number = -1; dx <= 1; dx += 1) {
      for (let dy: number = -1; dy <= 1; dy += 1) {
        if (dx === 0 && dy === 0) {
          continue;
        }
        if (this.grid.getCollision(x + dx, y + dy)) {
          count += 1;
        }
      }
    }
    return count;
  }

  /**
   * Returns true if the tile has at most maxWalls adjacent walls.
   * @param x - Tile X coordinate
   * @param y - Tile Y coordinate
   * @param maxWalls - Maximum allowed adjacent walls
   * @returns True if the tile is considered safe
   */
  private isSafePosition(x: number, y: number, maxWalls: number): boolean {
    return this.countAdjacentWalls(x, y) <= maxWalls;
  }
}
