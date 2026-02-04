import CanvasRenderer from '../CanvasRenderer.js';
import KeyListener from '../KeyListener.js';
import Vector2 from '../Vector2.js';
import { CollisionDetection } from '../CollisionDetection.js';
import Scene from './Scene.js';
import SceneLose from './SceneLose.js';
import SceneWin from './SceneWin.js';
import Player from '../Entities/Player.js';
import SkeletonArcher from '../Entities/SkeletonArcher.js';
import Skeleton from '../Entities/Skeleton.js';
import Blob from '../Entities/Blob.js';
import ArmoredSkeleton from '../Entities/ArmoredSkeleton.js';
import Boss from '../Entities/Boss.js';
import AttackEffect from '../Entities/AttackEffect.js';
import Chest from '../Entities/Chest.js';
import Door from '../Entities/Door.js';
import Grid from '../Grid.js';
import Floor1 from '../Scenes/TowerFloor1.js';
import Floor2 from '../Scenes/TowerFloor2.js';
import Floor3 from '../Scenes/TowerFloor3.js';
import EquationGenerator, { OPERATORS } from '../MathLogic/EquationGenerator.js';
import DrawingCanvas from '../DrawingCanvas/DrawingCanvas.js';
import InputMode from '../InputMode.js';
export default class Level extends Scene {
    player;
    grid;
    floorData;
    floorNumber;
    keyListener;
    enemies = [];
    arrows = [];
    attackEffects = [];
    currentTime = 0;
    heartImage;
    keyImage;
    keyOutlineImage;
    chest;
    door;
    bossArmoredSpawned = false;
    debugSkipLevel = false;
    drawingCanvas = null;
    static DEBUG_MODE = true;
    constructor(boardSize, floorNumber = 1) {
        super(boardSize);
        this.floorNumber = floorNumber;
        this.keyListener = new KeyListener();
        if (floorNumber === 4) {
            this.floorData = new Floor2();
        }
        else if (floorNumber === 3) {
            this.floorData = new Floor1();
        }
        else if (floorNumber === 2) {
            this.floorData = new Floor3();
        }
        else {
            this.floorData = new Floor2();
        }
        this.heartImage = CanvasRenderer.loadNewImage('assets/ui/pixelHeart.png');
        this.keyImage = CanvasRenderer.loadNewImage('assets/ui/Key.png');
        this.keyOutlineImage = CanvasRenderer.loadNewImage('assets/ui/KeyOutline.png');
        this.grid = new Grid(this.floorData.getColumns(), this.floorData.getRows(), this.floorData.getCollisions());
        let spawnGridPos;
        let chestPos;
        let doorPos;
        if (floorNumber === 4) {
            spawnGridPos = new Vector2(19, 14);
            chestPos = new Vector2(-10, -10);
            doorPos = new Vector2(-10, 0);
        }
        else if (floorNumber === 3) {
            spawnGridPos = new Vector2(18.5, 22.5);
            chestPos = new Vector2(31.7, 13);
            doorPos = new Vector2(26.5, 5.5);
        }
        else if (floorNumber === 2) {
            spawnGridPos = new Vector2(19, 14);
            chestPos = new Vector2(28, 10);
            doorPos = new Vector2(10.5, 5.5);
        }
        else {
            spawnGridPos = new Vector2(19, 14);
            chestPos = new Vector2(10, 10);
            doorPos = new Vector2(18.5, 5);
        }
        this.player = new Player(this.grid, spawnGridPos, new Vector2(0, 0), 3, 4, this.keyListener);
        this.chest = new Chest(chestPos);
        this.door = new Door(doorPos);
        this.spawnInitialEnemies();
    }
    spawnInitialEnemies() {
        if (this.floorNumber === 1) {
            this.spawnEnemy('Blob', new Vector2(10, 12));
        }
        if (this.floorNumber === 3) {
            this.spawnEnemy('Blob', new Vector2(10, 12));
            this.spawnEnemy('Blob', new Vector2(25, 10));
        }
        else if (this.floorNumber === 2) {
            this.spawnEnemy('Skeleton', new Vector2(7, 9));
            this.spawnEnemy('Skeleton', new Vector2(30, 9));
            this.spawnEnemy('Archer', new Vector2(7, 19));
            this.spawnEnemy('Archer', new Vector2(30, 19));
            this.spawnEnemy('Armored', new Vector2(19, 8));
        }
        else if (this.floorNumber === 4) {
            this.spawnEnemy('Boss', new Vector2(19, 12));
        }
    }
    spawnEnemy(enemyType, position) {
        let enemy = null;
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
            const equation = EquationGenerator.generateEquation(1, OPERATORS);
            enemy.assignEquation(equation);
            this.enemies.push(enemy);
        }
    }
    areAllEnemiesDead() {
        return this.enemies.every((enemy) => enemy.isDead);
    }
    update(delta) {
        this.currentTime += delta;
        if (this.player) {
            this.player.update(delta);
            for (const enemy of this.enemies) {
                enemy.update(delta);
                if (!enemy.isDead) {
                    enemy.pursue(this.player.getPosition());
                    if (enemy instanceof SkeletonArcher) {
                        if (enemy.isInRange(this.player.getPosition()) &&
                            enemy.canAttack(this.currentTime)) {
                            const arrow = enemy.fireArrow(this.player.getPosition(), this.currentTime);
                            if (arrow) {
                                arrow.setGrid(this.grid);
                                this.arrows.push(arrow);
                            }
                        }
                    }
                }
            }
            this.separateOverlappingEnemies();
            if (InputMode.isDrawing() && this.player.getCurrentInput().length > 0) {
                for (const enemy of this.enemies) {
                    if (!enemy.isDead && enemy.validateAnswer(this.player.getCurrentInput())) {
                        this.player.submitAnswer();
                        break;
                    }
                }
            }
            if (this.player.wasAnswerSubmitted()) {
                const playerAnswer = this.player.getCurrentInput();
                for (const enemy of this.enemies) {
                    if (enemy.isDead) {
                        continue;
                    }
                    if (enemy.validateAnswer(playerAnswer)) {
                        const attackEffect = new AttackEffect(enemy.getPosition());
                        this.attackEffects.push(attackEffect);
                        enemy.takeDamage(1);
                        if (enemy instanceof Blob) {
                            const childBlobs = enemy.getChildBlobs();
                            for (const child of childBlobs) {
                                child.setGrid(this.grid);
                                const equation = EquationGenerator.generateEquation(1, OPERATORS);
                                child.assignEquation(equation);
                                this.enemies.push(child);
                            }
                        }
                        if (!enemy.isDead) {
                            const newEquation = EquationGenerator.generateEquation(1, OPERATORS);
                            enemy.assignEquation(newEquation);
                        }
                        break;
                    }
                }
                this.player.clearInput();
                this.player.resetAnswerSubmitted();
            }
            for (const arrow of this.arrows) {
                arrow.update(delta);
                if (this.player && arrow.canCollide()) {
                    const tip = arrow.getTipPosition();
                    const playerPos = this.player.getPosition();
                    const playerRadius = 0.3;
                    if (!this.player.isImmune() && CollisionDetection.checkCircleCollision(tip, 0.12, playerPos, playerRadius)) {
                        const knockbackDir = new Vector2(playerPos.x - tip.x, playerPos.y - tip.y);
                        const distance = Math.sqrt(knockbackDir.x * knockbackDir.x + knockbackDir.y * knockbackDir.y);
                        if (distance > 0) {
                            knockbackDir.x /= distance;
                            knockbackDir.y /= distance;
                        }
                        this.player.takeDamage(arrow.getDamage());
                        this.player.applyKnockback(knockbackDir, 1.6);
                        this.player.playHurtAnimation();
                        this.player.grantImmunity();
                        arrow.deactivate('player');
                        const sourceEnemy = arrow.getSourceEnemy();
                        if (sourceEnemy && sourceEnemy instanceof SkeletonArcher) {
                            sourceEnemy.freeze(3000);
                        }
                    }
                }
            }
            for (const enemy of this.enemies) {
                if (!enemy.isDead && this.player && !this.player.isImmune()) {
                    const enemyPos = enemy.getPosition();
                    const playerPos = this.player.getPosition();
                    const enemyRadius = 0.4;
                    const playerRadius = 0.3;
                    if (CollisionDetection.checkCircleCollision(enemyPos, enemyRadius, playerPos, playerRadius)) {
                        const knockbackDir = new Vector2(playerPos.x - enemyPos.x, playerPos.y - enemyPos.y);
                        const distance = Math.sqrt(knockbackDir.x * knockbackDir.x + knockbackDir.y * knockbackDir.y);
                        if (distance > 0) {
                            knockbackDir.x /= distance;
                            knockbackDir.y /= distance;
                        }
                        if (enemy instanceof Skeleton ||
                            enemy instanceof ArmoredSkeleton ||
                            enemy instanceof Boss) {
                            enemy.triggerAttack();
                        }
                        else if (enemy instanceof Blob) {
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
            this.arrows = this.arrows.filter((arrow) => !arrow.shouldRemove());
            for (const effect of this.attackEffects) {
                effect.update(delta);
            }
            this.attackEffects = this.attackEffects.filter((effect) => !effect.isDone());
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
            const canOpenChest = this.floorNumber === 3 || this.areAllEnemiesDead();
            this.chest.update(delta, this.player, canOpenChest);
            this.door.update(this.player);
        }
    }
    render(canvas) {
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        const renderW = this.grid.getWidth();
        const renderH = this.grid.getHeight();
        let shakeX = 0;
        let shakeY = 0;
        for (const enemy of this.enemies) {
            if (enemy instanceof Boss && enemy.isScreenShakeActive()) {
                const intensity = enemy.getScreenShakeIntensity();
                shakeX = (Math.random() - 0.5) * intensity * 2;
                shakeY = (Math.random() - 0.5) * intensity * 2;
                break;
            }
        }
        ctx.save();
        ctx.translate(shakeX, shakeY);
        ctx.drawImage(this.floorData.getBackground(), 0, 0, renderW, renderH);
        this.chest.render(ctx, 16);
        for (const enemy of this.enemies) {
            enemy.render(ctx);
        }
        for (const arrow of this.arrows) {
            arrow.render(ctx);
        }
        for (const effect of this.attackEffects) {
            effect.render(ctx);
        }
        if (this.player) {
            this.player.render(ctx);
        }
        this.drawHearts(ctx);
        this.drawKeyIndicator(ctx);
        ctx.restore();
        const fg = this.floorData.getForeground();
        if (fg) {
            ctx.drawImage(fg, 0, 0, renderW, renderH);
        }
        if (InputMode.isDrawing()) {
            if (!this.drawingCanvas) {
                this.drawingCanvas = new DrawingCanvas(canvas);
                this.drawingCanvas.setSubmitCallback((digit) => {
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
        }
        else if (this.drawingCanvas) {
            this.drawingCanvas.hide();
        }
    }
    handleClick(x, y) {
        if (InputMode.isDrawing() && this.drawingCanvas) {
            if (this.drawingCanvas.handleClick(x, y)) {
                return true;
            }
        }
        return false;
    }
    drawHearts(ctx) {
        if (!this.player) {
            return;
        }
        const heartSize = 24;
        const heartSpacing = 4;
        const startX = 10;
        const startY = 10;
        const currentHealth = Math.max(0, this.player.getCurrentHealth());
        const maxHealth = this.player.getMaxHealth();
        for (let i = 0; i < maxHealth; i++) {
            const x = startX + (i * (heartSize + heartSpacing));
            const y = startY;
            if (i < currentHealth) {
                ctx.drawImage(this.heartImage, x, y, heartSize, heartSize);
            }
            else {
                ctx.globalAlpha = 0.3;
                ctx.drawImage(this.heartImage, x, y, heartSize, heartSize);
                ctx.globalAlpha = 1.0;
            }
        }
    }
    drawKeyIndicator(ctx) {
        if (!this.player) {
            return;
        }
        const keySize = 54;
        const x = 1;
        const y = 38;
        if (this.player.hasCollectedKey()) {
            ctx.drawImage(this.keyImage, x, y, keySize, keySize);
        }
        else {
            ctx.drawImage(this.keyOutlineImage, x, y, keySize, keySize);
        }
    }
    separateOverlappingEnemies() {
        const separationDistance = 1.8;
        for (let i = 0; i < this.enemies.length; i++) {
            for (let j = i + 1; j < this.enemies.length; j++) {
                const enemy1 = this.enemies[i];
                const enemy2 = this.enemies[j];
                if (!enemy1 || !enemy2 || enemy1.isDead || enemy2.isDead) {
                    continue;
                }
                const pos1 = enemy1.getPosition();
                const pos2 = enemy2.getPosition();
                const dx = pos2.x - pos1.x;
                const dy = pos2.y - pos1.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < separationDistance && distance > 0) {
                    const overlap = separationDistance - distance;
                    const pushX = (dx / distance) * overlap * 0.5;
                    const pushY = (dy / distance) * overlap * 0.5;
                    pos1.x -= pushX;
                    pos1.y -= pushY;
                    pos2.x += pushX;
                    pos2.y += pushY;
                }
            }
        }
    }
    processInput() {
        if (Level.DEBUG_MODE && this.keyListener.keyPressed(KeyListener.KEY_N)) {
            this.debugSkipLevel = true;
        }
    }
    getNextScene() {
        if (this.player && this.player.getCurrentHealth() <= 0) {
            return new SceneLose(new Vector2(608, 448), this.floorNumber);
        }
        if (this.floorNumber === 4 && this.areAllEnemiesDead()) {
            return new SceneWin(this.boardSize);
        }
        if (this.debugSkipLevel) {
            return new Level(this.boardSize, this.floorNumber + 1);
        }
        if (this.door.hasPlayerEntered()) {
            return new Level(this.boardSize, this.floorNumber + 1);
        }
        return null;
    }
}
//# sourceMappingURL=Level.js.map