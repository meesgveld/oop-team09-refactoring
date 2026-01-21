import Vector2 from '../Vector2.js';
import Player from './Player.js';
import Blob from './Blob.js';
import Skeleton from './Skeleton.js';
import SkeletonArcher from './SkeletonArcher.js';
import ArmoredSkeleton from './ArmoredSkeleton.js';
export default class Spawner {
    spawnInterval;
    remainingEnemySpawns;
    keyListener;
    playerSpawnPosition;
    worldSize;
    grid;
    minDistance;
    maxDistance;
    playerSpawned = false;
    constructor(spawnInterval, remainingEnemySpawns, keyListener, playerSpawnPosition, worldSize, grid, minDistance = 4, maxDistance = 8) {
        this.spawnInterval = spawnInterval;
        this.remainingEnemySpawns = remainingEnemySpawns;
        this.keyListener = keyListener;
        this.playerSpawnPosition = playerSpawnPosition;
        this.worldSize = worldSize;
        this.grid = grid;
        this.minDistance = minDistance;
        this.maxDistance = maxDistance;
    }
    getRemainingSpawns() {
        return this.remainingEnemySpawns;
    }
    spawnPlayer() {
        this.playerSpawned = true;
        return new Player(this.grid, new Vector2(this.playerSpawnPosition.x, this.playerSpawnPosition.y), new Vector2(0, 0), this.worldSize, 3, 4, this.keyListener);
    }
    spawnBlob(player) {
        if (this.remainingEnemySpawns <= 0) {
            return null;
        }
        const spawnPos = this.getSpawnPosition(player);
        this.remainingEnemySpawns -= 1;
        return new Blob(spawnPos);
    }
    spawnSkeleton(player) {
        if (this.remainingEnemySpawns <= 0) {
            return null;
        }
        const spawnPos = this.getSpawnPosition(player);
        this.remainingEnemySpawns -= 1;
        return new Skeleton(spawnPos);
    }
    spawnSkeletonArcher(player) {
        if (this.remainingEnemySpawns <= 0) {
            return null;
        }
        const spawnPos = this.getSpawnPosition(player);
        this.remainingEnemySpawns -= 1;
        return new SkeletonArcher(spawnPos);
    }
    spawnArmoredSkeleton(player) {
        if (this.remainingEnemySpawns <= 0) {
            return null;
        }
        const spawnPos = this.getSpawnPosition(player);
        this.remainingEnemySpawns -= 1;
        return new ArmoredSkeleton(spawnPos);
    }
    spawnRandomEnemy(player) {
        if (this.remainingEnemySpawns <= 0) {
            return null;
        }
        const enemyTypes = ['blob', 'skeleton', 'skeletonArcher', 'armoredSkeleton'];
        const randomType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
        switch (randomType) {
            case 'skeleton':
                return this.spawnSkeleton(player);
            case 'skeletonArcher':
                return this.spawnSkeletonArcher(player);
            case 'armoredSkeleton':
                return this.spawnArmoredSkeleton(player);
            default:
                return this.spawnBlob(player);
        }
    }
    getSpawnPosition(player) {
        let attempts = 0;
        const maxAttempts = 20;
        while (attempts < maxAttempts) {
            const angle = Math.random() * Math.PI * 2;
            const dist = this.minDistance + Math.random() * (this.maxDistance - this.minDistance);
            const spawnX = Math.round(player.getPosition().x + Math.cos(angle) * dist);
            const spawnY = Math.round(player.getPosition().y + Math.sin(angle) * dist);
            if (!this.grid.getCollision(spawnX, spawnY)) {
                return new Vector2(spawnX, spawnY);
            }
            attempts += 1;
        }
        return new Vector2(player.getPosition().x, player.getPosition().y);
    }
}
//# sourceMappingURL=Spawner.js.map