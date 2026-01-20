import LivingEntity from './LivingEntity.js';
import Vector2 from '../Vector2.js';
export default class Enemy extends LivingEntity {
    attackRange;
    activeEquation = null;
    speed;
    damage;
    grid = null;
    cachedPathTarget = null;
    recalculatePathTimer = 0;
    pathRecalculateInterval = 0.3;
    freezeTimer = 0;
    constructor(position, velocity, width, height, maxHealth, attackRange, speed, damage) {
        super(position, velocity, width, height, maxHealth);
        this.attackRange = attackRange;
        this.speed = speed;
        this.damage = damage;
    }
    setGrid(grid) {
        this.grid = grid;
    }
    freeze(durationMs) {
        this.freezeTimer = durationMs;
    }
    isFrozen() {
        return this.freezeTimer > 0;
    }
    updateFreeze(deltaTime) {
        if (this.freezeTimer > 0) {
            this.freezeTimer -= deltaTime;
            if (this.freezeTimer < 0) {
                this.freezeTimer = 0;
            }
        }
    }
    findPathAroundObstacle(targetPosition) {
        if (!this.grid) {
            return targetPosition;
        }
        const startX = Math.round(this.position.x);
        const startY = Math.round(this.position.y);
        const targetX = Math.round(targetPosition.x);
        const targetY = Math.round(targetPosition.y);
        if (startX === targetX && startY === targetY) {
            return new Vector2(startX, startY);
        }
        const countAdjacentWalls = (x, y) => {
            let count = 0;
            for (let dx = -1; dx <= 1; dx += 1) {
                for (let dy = -1; dy <= 1; dy += 1) {
                    if (dx === 0 && dy === 0) {
                        continue;
                    }
                    if (this.grid.getCollision(x + dx, y + dy)) {
                        count += 1;
                    }
                }
            }
            return count;
        };
        const isSafePosition = (x, y, maxWalls) => {
            const wallCount = countAdjacentWalls(x, y);
            return wallCount <= maxWalls;
        };
        const neighbors = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 },
            { dx: 1, dy: 1 },
            { dx: 1, dy: -1 },
            { dx: -1, dy: 1 },
            { dx: -1, dy: -1 }
        ];
        const foundPaths = [];
        const maxWallLimits = [1, 3, 5];
        for (const maxWallLimit of maxWallLimits) {
            if (foundPaths.length > 0) {
                break;
            }
            const queue = [];
            const visited = new Set();
            queue.push({ x: startX, y: startY, path: [], wallCount: 0 });
            visited.add(`${startX},${startY}`);
            let iterations = 0;
            const maxIterations = 300;
            while (queue.length > 0 && iterations < maxIterations) {
                iterations += 1;
                const current = queue.shift();
                if (!current) {
                    break;
                }
                if (current.x === targetX && current.y === targetY) {
                    if (current.path.length > 0 && current.path[0]) {
                        const firstStep = current.path[0];
                        foundPaths.push({
                            x: firstStep.x,
                            y: firstStep.y,
                            wallCount: countAdjacentWalls(firstStep.x, firstStep.y)
                        });
                        if (foundPaths.length >= 3) {
                            break;
                        }
                        continue;
                    }
                    return new Vector2(startX, startY);
                }
                for (const dir of neighbors) {
                    const nextX = current.x + dir.dx;
                    const nextY = current.y + dir.dy;
                    const key = `${nextX},${nextY}`;
                    let canMove = !this.grid.getCollision(nextX, nextY);
                    if (canMove && (dir.dx !== 0 && dir.dy !== 0)) {
                        const checkX = !this.grid.getCollision(current.x + dir.dx, current.y);
                        const checkY = !this.grid.getCollision(current.x, current.y + dir.dy);
                        canMove = checkX && checkY;
                    }
                    if (!visited.has(key) && canMove && isSafePosition(nextX, nextY, maxWallLimit)) {
                        visited.add(key);
                        const newPath = [...current.path];
                        if (newPath.length === 0) {
                            newPath.push({ x: nextX, y: nextY });
                        }
                        const wallCount = countAdjacentWalls(nextX, nextY);
                        queue.push({ x: nextX, y: nextY, path: newPath, wallCount: wallCount });
                    }
                }
            }
        }
        if (foundPaths.length > 0 && foundPaths[0]) {
            foundPaths.sort((a, b) => a.wallCount - b.wallCount);
            const bestPath = foundPaths[0];
            return new Vector2(bestPath.x, bestPath.y);
        }
        let bestNeighbor = null;
        let bestScore = Infinity;
        for (const dir of neighbors) {
            const nextX = startX + dir.dx;
            const nextY = startY + dir.dy;
            let canMove = !this.grid.getCollision(nextX, nextY);
            if (canMove && (dir.dx !== 0 && dir.dy !== 0)) {
                const checkX = !this.grid.getCollision(startX + dir.dx, startY);
                const checkY = !this.grid.getCollision(startX, startY + dir.dy);
                canMove = checkX && checkY;
            }
            if (canMove) {
                const distance = Math.sqrt((targetX - nextX) ** 2 + (targetY - nextY) ** 2);
                const wallCount = countAdjacentWalls(nextX, nextY);
                const score = distance + (wallCount * 5);
                if (score < bestScore) {
                    bestScore = score;
                    bestNeighbor = { x: nextX, y: nextY };
                }
            }
        }
        if (bestNeighbor) {
            return new Vector2(bestNeighbor.x, bestNeighbor.y);
        }
        return new Vector2(startX, startY);
    }
    moveTowardsWithCollision(target, speed) {
        if (!this.grid) {
            return this.moveTowards(target, speed);
        }
        const dx = target.x - this.position.x;
        const dy = target.y - this.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance <= speed || distance === 0) {
            this.position.set(target.x, target.y);
            return 0;
        }
        const moveX = (dx / distance) * speed;
        const moveY = (dy / distance) * speed;
        const nextX = this.position.x + moveX;
        const nextY = this.position.y + moveY;
        const tileX = Math.floor(nextX);
        const tileY = Math.floor(nextY);
        if (this.grid.getCollision(tileX, tileY)) {
            return distance;
        }
        this.position.x = nextX;
        this.position.y = nextY;
        return distance;
    }
    update(_delta) {
    }
    validateAnswer(playerInput) {
        return this.activeEquation ? this.activeEquation.validateAnswer(playerInput) : false;
    }
    assignEquation(eq) {
        this.activeEquation = eq;
    }
    render(ctx) {
        if (this.activeEquation && !this.isDead) {
            const tileSize = 16;
            ctx.fillStyle = 'white';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(this.activeEquation.getDisplayString(), this.position.x * tileSize + tileSize / 2, this.position.y * tileSize - 5);
        }
    }
}
//# sourceMappingURL=Enemy.js.map