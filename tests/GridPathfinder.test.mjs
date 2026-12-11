import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import Grid from '../build/Grid.js';
import Vector2 from '../build/Vector2.js';
import GridPathfinder from '../build/Pathfinding/GridPathfinder.js';

/**
 * Helper to create a grid from a 2D array of 0 (open) and 1 (wall).
 */
function createGrid(rows) {
  const height = rows.length;
  const width = rows[0].length;
  const flat = rows.flat();
  return new Grid(width, height, flat);
}

describe('GridPathfinder', () => {
  it('returns the current tile when already at the target', () => {
    const grid = createGrid([
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0]
    ]);
    const pathfinder = new GridPathfinder(grid);
    const step = pathfinder.findNextStep(new Vector2(1, 1), new Vector2(1, 1));
    assert.deepEqual({ x: step.x, y: step.y }, { x: 1, y: 1 });
  });

  it('steps directly toward the target on an open grid', () => {
    const grid = createGrid([
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0]
    ]);
    const pathfinder = new GridPathfinder(grid);
    const step = pathfinder.findNextStep(new Vector2(1, 2), new Vector2(4, 2));
    assert.deepEqual({ x: step.x, y: step.y }, { x: 2, y: 2 });
  });

  it('routes around a blocking wall instead of stepping into it', () => {
    const grid = createGrid([
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 1, 0, 0],
      [0, 0, 0, 1, 0, 0],
      [0, 0, 0, 1, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0]
    ]);
    const pathfinder = new GridPathfinder(grid);
    const step = pathfinder.findNextStep(new Vector2(2, 2), new Vector2(4, 2));
    assert.equal(grid.getCollision(step.x, step.y), false);
    assert.notDeepEqual({ x: step.x, y: step.y }, { x: 3, y: 2 });
  });

  it('does not cut diagonally across a wall corner', () => {
    const grid = createGrid([
      [0, 0, 0, 0, 0],
      [0, 0, 1, 0, 0],
      [0, 1, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0]
    ]);
    const pathfinder = new GridPathfinder(grid);
    // From (1,1) toward (2,2): both (2,1) and (1,2) are walls, so diagonal move is illegal
    const step = pathfinder.findNextStep(new Vector2(1, 1), new Vector2(2, 2));
    assert.notDeepEqual({ x: step.x, y: step.y }, { x: 2, y: 2 });
    assert.equal(grid.getCollision(step.x, step.y), false);
  });

  it('falls back safely when the target is completely enclosed by walls', () => {
    const grid = createGrid([
      [0, 0, 0, 0, 0],
      [0, 0, 1, 1, 1],
      [0, 0, 1, 0, 1],
      [0, 0, 1, 1, 1],
      [0, 0, 0, 0, 0]
    ]);
    const pathfinder = new GridPathfinder(grid);
    const step = pathfinder.findNextStep(new Vector2(1, 2), new Vector2(3, 2));
    assert.equal(grid.getCollision(step.x, step.y), false);
  });
});
