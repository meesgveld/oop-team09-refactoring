# Class Diagram - Tower Defense Math Game

## Visual Overview

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                    CORE                                         │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│    Game     │◄─────│  SceneGame   │─────►│   Scene     │
│  (abstract) │      │   extends    │ has  │  (abstract) │
└─────────────┘      └──────────────┘      └──────┬──────┘
                                                  │
                     ┌─────────────────────────────┼─────────────────────────────┐
                     │                             │                             │
              ┌──────▼──────┐             ┌────────▼────────┐           ┌────────▼────────┐
              │ SceneStart  │             │     Level       │           │   SceneLose     │
              └─────────────┘             └─────────────────┘           └─────────────────┘
              ┌─────────────┐             ┌─────────────────┐
              │SceneCredits │             │    SceneWin     │
              └─────────────┘             └─────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                                  ENTITIES                                       │
└─────────────────────────────────────────────────────────────────────────────────┘

                              ┌─────────────┐
                              │   Entity    │
                              │  (abstract) │
                              └──────┬──────┘
                                     │
              ┌──────────────────────┼──────────────────────┐
              │                      │                      │
       ┌──────▼──────┐        ┌──────▼──────┐        ┌──────▼──────┐
       │LivingEntity │        │    Arrow    │        │AttackEffect │
       │  (abstract) │        └─────────────┘        └─────────────┘
       └──────┬──────┘
              │
       ┌──────┴──────┐
       │             │
┌──────▼──────┐ ┌────▼────┐
│   Player    │ │  Enemy  │
└─────────────┘ │(abstract)│
                └────┬────┘
    ┌────────────────┼────────────────┬────────────────┬────────────────┐
    │                │                │                │                │
┌───▼───┐      ┌─────▼─────┐    ┌─────▼─────┐   ┌──────▼──────┐   ┌─────▼─────┐
│ Blob  │      │ Skeleton  │    │ Skeleton  │   │  Armored    │   │   Boss    │
└───────┘      └───────────┘    │  Archer   │   │  Skeleton   │   └───────────┘
                                └───────────┘   └─────────────┘
```

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                               UTILITY CLASSES                                   │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐   ┌──────────────┐   ┌─────────────┐   ┌──────────────┐
│   Vector2   │   │     Grid     │   │ KeyListener │   │    Sprite    │
└─────────────┘   └──────────────┘   └─────────────┘   └──────────────┘

┌───────────────┐   ┌────────────────────┐   ┌───────────────┐
│CanvasRenderer │   │ CollisionDetection │   │ DrawingCanvas │
└───────────────┘   └────────────────────┘   └───────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                               MATH LOGIC                                        │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐        ┌───────────────────┐
│  Equation   │◄───────│ EquationGenerator │
└─────────────┘        └───────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                               FLOOR DATA                                        │
└─────────────────────────────────────────────────────────────────────────────────┘

                         ┌─────────────┐
                         │  FloorData  │
                         │  (abstract) │
                         └──────┬──────┘
              ┌─────────────────┼─────────────────┐
              │                 │                 │
       ┌──────▼──────┐   ┌──────▼──────┐   ┌──────▼──────┐
       │   Floor1    │   │   Floor2    │   │   Floor3    │
       └─────────────┘   └─────────────┘   └─────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                            GAME OBJECTS                                         │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│ GameObject  │   │    Chest    │   │    Door     │   │   Spawner   │
└─────────────┘   └─────────────┘   └─────────────┘   └─────────────┘
```

---

## Detailed Class Specifications

---

### Game (abstract)
**File:** `src/Game.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                         Game «abstract»                      │
├──────────────────────────────────────────────────────────────┤
│ + STATE_IDLE: number = 0                  «static readonly»  │
│ + STATE_STARTING: number = 1              «static readonly»  │
│ + STATE_RUNNING: number = 2               «static readonly»  │
│ + STATE_STOPPING: number = 3              «static readonly»  │
│ + NORMAL_MODE: number = 0                 «static readonly»  │
│ + PLAY_CATCH_UP: number = 1               «static readonly»  │
├──────────────────────────────────────────────────────────────┤
│ # canvas: HTMLCanvasElement                                  │
│ # ctx: CanvasRenderingContext2D                              │
│ - mode: number                                               │
│ - state: number                                              │
│ - previousElapsed: number = 0                                │
│ - gameStart: number = 0                                      │
│ - frameEnd: number = 0                                       │
│ + gameTime: number = 0                                       │
│ + frameCount: number = 0                                     │
│ + fps: number = 0                                            │
│ + load: number = 0                                           │
├──────────────────────────────────────────────────────────────┤
│ + constructor(canvas: HTMLCanvasElement, mode?: number)      │
│ - resize(): void                                             │
│ + processInput(): void                          «abstract»   │
│ + update(delta: number): boolean                «abstract»   │
│ + render(): void                                «abstract»   │
│ + start(): void                                              │
│ + stop(): void                                               │
│ + isInState(state: number): boolean                          │
│ - step(timestamp: number): void                              │
└──────────────────────────────────────────────────────────────┘
```

---

### SceneGame
**File:** `src/SceneGame.ts`
**Extends:** Game

```
┌──────────────────────────────────────────────────────────────┐
│                         SceneGame                            │
├──────────────────────────────────────────────────────────────┤
│ # canvas: HTMLCanvasElement                     «override»   │
│ - keyListener: KeyListener                                   │
│ - currentScene: Scene                                        │
├──────────────────────────────────────────────────────────────┤
│ + constructor(canvas: HTMLCanvasElement)                     │
│ + processInput(): void                          «override»   │
│ + update(delta: number): boolean                «override»   │
│ - updateCanvasStyle(): void                                  │
│ + handleCreditsButtonClick(): void                           │
│ + render(): void                                «override»   │
└──────────────────────────────────────────────────────────────┘
```

---

### Scene (abstract)
**File:** `src/Scenes/Scene.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                       Scene «abstract»                       │
├──────────────────────────────────────────────────────────────┤
│ # boardSize: Vector2                                         │
├──────────────────────────────────────────────────────────────┤
│ + constructor(boardSize: Vector2)                            │
│ + processInput(keyListener: KeyListener): void  «abstract»   │
│ + update(delta: number): void                   «abstract»   │
│ + getNextScene(): Scene | null                  «abstract»   │
│ + render(canvas: HTMLCanvasElement): void       «abstract»   │
└──────────────────────────────────────────────────────────────┘
```

---

### SceneStart
**File:** `src/Scenes/SceneStart.ts`
**Extends:** Scene

```
┌──────────────────────────────────────────────────────────────┐
│                        SceneStart                            │
├──────────────────────────────────────────────────────────────┤
│ - starting: boolean                                          │
│ - openCredits: boolean                                       │
│ - backgroundImage: HTMLImageElement                          │
│ - creditsButtonImage: HTMLImageElement                       │
├──────────────────────────────────────────────────────────────┤
│ + constructor(boardSize: Vector2)                            │
│ + processInput(keyListener: KeyListener): void  «override»   │
│ + handleMouseClick(x: number, y: number): void               │
│ + handleMouseMove(x: number, y: number): void                │
│ + update(delta: number): void                   «override»   │
│ + getNextScene(): Scene | null                  «override»   │
│ + render(canvas: HTMLCanvasElement): void       «override»   │
│ + openCreditsFromUi(): void                                  │
└──────────────────────────────────────────────────────────────┘
```

---

### SceneLose
**File:** `src/Scenes/SceneLose.ts`
**Extends:** Scene

```
┌──────────────────────────────────────────────────────────────┐
│                        SceneLose                             │
├──────────────────────────────────────────────────────────────┤
│ - retryLevel: boolean                                        │
│ - returnToStart: boolean                                     │
│ - floorNumber: number                                        │
│ - backgroundImage: HTMLImageElement                          │
├──────────────────────────────────────────────────────────────┤
│ + constructor(boardSize: Vector2, floorNumber?: number)      │
│ + processInput(keyListener: KeyListener): void  «override»   │
│ + update(delta: number): void                   «override»   │
│ + getNextScene(): Scene | null                  «override»   │
│ + render(canvas: HTMLCanvasElement): void       «override»   │
└──────────────────────────────────────────────────────────────┘
```

---

### SceneWin
**File:** `src/Scenes/SceneWin.ts`
**Extends:** Scene

```
┌──────────────────────────────────────────────────────────────┐
│                         SceneWin                             │
├──────────────────────────────────────────────────────────────┤
│ - goToStart: boolean                                         │
│ - endscreenImage: HTMLImageElement                           │
├──────────────────────────────────────────────────────────────┤
│ + constructor(boardSize: Vector2)                            │
│ + processInput(keyListener: KeyListener): void  «override»   │
│ + update(delta: number): void                   «override»   │
│ + getNextScene(): Scene | null                  «override»   │
│ + render(canvas: HTMLCanvasElement): void       «override»   │
└──────────────────────────────────────────────────────────────┘
```

---

### SceneCredits
**File:** `src/Scenes/SceneCredits.ts`
**Extends:** Scene

```
┌──────────────────────────────────────────────────────────────┐
│                       SceneCredits                           │
├──────────────────────────────────────────────────────────────┤
│ - goBack: boolean                                            │
│ - creditsImage: HTMLImageElement                             │
├──────────────────────────────────────────────────────────────┤
│ + constructor(boardSize: Vector2)                            │
│ + processInput(keyListener: KeyListener): void  «override»   │
│ + update(delta: number): void                   «override»   │
│ + getNextScene(): Scene | null                  «override»   │
│ + render(canvas: HTMLCanvasElement): void       «override»   │
│ + goBackFromUi(): void                                       │
└──────────────────────────────────────────────────────────────┘
```

---

### Level
**File:** `src/Scenes/Level.ts`
**Extends:** Scene

```
┌──────────────────────────────────────────────────────────────┐
│                          Level                               │
├──────────────────────────────────────────────────────────────┤
│ - DEBUG_MODE: boolean = true              «static readonly»  │
├──────────────────────────────────────────────────────────────┤
│ - player: Player | null                                      │
│ - grid: Grid                                                 │
│ - floorData: FloorData                                       │
│ - floorNumber: number                                        │
│ - keyListener: KeyListener                                   │
│ - enemies: Enemy[] = []                                      │
│ - arrows: Arrow[] = []                                       │
│ - attackEffects: AttackEffect[] = []                         │
│ - currentTime: number = 0                                    │
│ - heartImage: HTMLImageElement                               │
│ - keyImage: HTMLImageElement                                 │
│ - keyOutlineImage: HTMLImageElement                          │
│ - chest: Chest                                               │
│ - door: Door                                                 │
│ - bossArmoredSpawned: boolean = false                        │
│ - debugSkipLevel: boolean = false                            │
├──────────────────────────────────────────────────────────────┤
│ + constructor(boardSize: Vector2, floorNumber?: number)      │
│ - spawnInitialEnemies(): void                                │
│ - spawnEnemy(enemyType: string, position: Vector2): void     │
│ - areAllEnemiesDead(): boolean                               │
│ + update(delta: number): void                   «override»   │
│ + render(canvas: HTMLCanvasElement): void       «override»   │
│ - drawHearts(ctx: CanvasRenderingContext2D): void            │
│ - drawKeyIndicator(ctx: CanvasRenderingContext2D): void      │
│ - separateOverlappingEnemies(): void                         │
│ + processInput(): void                          «override»   │
│ + getNextScene(): Scene | null                  «override»   │
└──────────────────────────────────────────────────────────────┘
```

---

### FloorData (abstract)
**File:** `src/Scenes/FloorData.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                     FloorData «abstract»                     │
├──────────────────────────────────────────────────────────────┤
│ # columns: number                               «abstract»   │
│ # rows: number                                  «abstract»   │
│ # collisionLayer: number[]                      «abstract»   │
│ # mapBackground: HTMLImageElement               «abstract»   │
├──────────────────────────────────────────────────────────────┤
│ + getColumns(): number                                       │
│ + getRows(): number                                          │
│ + getCollisions(): number[]                                  │
│ + getBackground(): HTMLImageElement                          │
│ + getForeground(): HTMLImageElement | null                   │
└──────────────────────────────────────────────────────────────┘
```

---

### Floor1 (TowerFloor1)
**File:** `src/Scenes/TowerFloor1.ts`
**Extends:** FloorData

```
┌──────────────────────────────────────────────────────────────┐
│                         Floor1                               │
├──────────────────────────────────────────────────────────────┤
│ # columns: number = 38                                       │
│ # rows: number = 28                                          │
│ # collisionLayer: number[]                                   │
│ # mapBackground: HTMLImageElement                            │
│ - mapForeground: HTMLImageElement                            │
├──────────────────────────────────────────────────────────────┤
│ + constructor()                                              │
│ + getForeground(): HTMLImageElement             «override»   │
└──────────────────────────────────────────────────────────────┘
```

---

### Floor2 (TowerFloor2)
**File:** `src/Scenes/TowerFloor2.ts`
**Extends:** FloorData

```
┌──────────────────────────────────────────────────────────────┐
│                         Floor2                               │
├──────────────────────────────────────────────────────────────┤
│ # columns: number = 38                                       │
│ # rows: number = 28                                          │
│ # collisionLayer: number[]                                   │
│ # mapBackground: HTMLImageElement                            │
├──────────────────────────────────────────────────────────────┤
│ + constructor()                                              │
└──────────────────────────────────────────────────────────────┘
```

---

### Floor3 (TowerFloor3)
**File:** `src/Scenes/TowerFloor3.ts`
**Extends:** FloorData

```
┌──────────────────────────────────────────────────────────────┐
│                         Floor3                               │
├──────────────────────────────────────────────────────────────┤
│ # columns: number = 38                                       │
│ # rows: number = 28                                          │
│ # collisionLayer: number[]                                   │
│ # mapBackground: HTMLImageElement                            │
│ - mapForeground: HTMLImageElement                            │
├──────────────────────────────────────────────────────────────┤
│ + constructor()                                              │
│ + getForeground(): HTMLImageElement             «override»   │
└──────────────────────────────────────────────────────────────┘
```

---

### GameObject
**File:** `src/Scenes/GameObject.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                       GameObject                             │
├──────────────────────────────────────────────────────────────┤
│ # position: Vector2                                          │
│ # image: HTMLImageElement                                    │
├──────────────────────────────────────────────────────────────┤
│ + constructor(path: string, x: number, y: number)            │
│ + render(ctx: CanvasRenderingContext2D, tileSize: number): void │
└──────────────────────────────────────────────────────────────┘
```

---

### Entity (abstract)
**File:** `src/Entities/Entity.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                      Entity «abstract»                       │
├──────────────────────────────────────────────────────────────┤
│ # position: Vector2                                          │
│ # velocity: Vector2                                          │
│ # destinationPosition: Vector2                               │
│ # width: number                                              │
│ # height: number                                             │
├──────────────────────────────────────────────────────────────┤
│ + constructor(position: Vector2, velocity: Vector2,          │
│               width: number, height: number)                 │
│ + moveTowards(target: Vector2, speed: number): number        │
│ + render(ctx: CanvasRenderingContext2D): void   «abstract»   │
│ + checkCollision(other: Entity): boolean                     │
│ + getPosition(): Vector2                                     │
└──────────────────────────────────────────────────────────────┘
```

---

### LivingEntity (abstract)
**File:** `src/Entities/LivingEntity.ts`
**Extends:** Entity

```
┌──────────────────────────────────────────────────────────────┐
│                   LivingEntity «abstract»                    │
├──────────────────────────────────────────────────────────────┤
│ # maxHealth: number                                          │
│ # currentHealth: number                                      │
│ + isDead: boolean = false                                    │
│ + canBeRemoved: boolean = false                              │
├──────────────────────────────────────────────────────────────┤
│ + constructor(position: Vector2, velocity: Vector2,          │
│               width: number, height: number, maxHealth: number) │
│ + takeDamage(amount: number): void                           │
│ + getCurrentHealth(): number                                 │
│ + getMaxHealth(): number                                     │
└──────────────────────────────────────────────────────────────┘
```

---

### Player
**File:** `src/Entities/Player.ts`
**Extends:** LivingEntity

```
┌──────────────────────────────────────────────────────────────┐
│                         Player                               │
├──────────────────────────────────────────────────────────────┤
│ - HITBOX_WIDTH: number = 16               «static readonly»  │
│ - HITBOX_HEIGHT: number = 16              «static readonly»  │
├──────────────────────────────────────────────────────────────┤
│ - grid: Grid                                                 │
│ - moveSpeed: number                                          │
│ - sourceFrameWidth: number = 100                «readonly»   │
│ - zoomSize: number = 64                         «readonly»   │
│ - frameDuration: number = 0.1                   «readonly»   │
│ - frameTimer: number = 0                                     │
│ - hasKey: boolean = false                                    │
│ - keyListener: KeyListener                                   │
│ - currentInput: string = ''                                  │
│ - answerSubmitted: boolean = false                           │
│ - sprite: Sprite                                             │
│ - facingRight: boolean = true                                │
│ - immunityTimer: number = 0                                  │
│ - immunityDuration: number = 1500               «readonly»   │
│ - blinkDuration: number = 1200                  «readonly»   │
│ - currentAction: string = 'idle'                             │
│ - renderScale: number = 1.0                     «readonly»   │
│ - collisionRadius: number = 0.3                 «readonly»   │
│ - isMoving: boolean = false                                  │
├──────────────────────────────────────────────────────────────┤
│ + constructor(grid: Grid, position: Vector2, velocity: Vector2, │
│               maxHealth: number, moveSpeed: number,          │
│               keyListener: KeyListener)                      │
│ + update(deltaTime: number): void                            │
│ - handleSmoothMovement(deltaTime: number): void              │
│ - checkCollisionAt(x: number, y: number): boolean            │
│ - playAnimation(deltaTime: number, startFrame: number,       │
│                 endFrame: number, loop: boolean): boolean    │
│ - handleNumberInput(): void                                  │
│ + render(ctx: CanvasRenderingContext2D): void   «override»   │
│ + triggerAttack(): void                                      │
│ + triggerHurt(): void                                        │
│ + triggerHeal(): void                                        │
│ + triggerShield(): void                                      │
│ + triggerTime(): void                                        │
│ + isImmune(): boolean                                        │
│ + grantImmunity(): void                                      │
│ + getPosition(): Vector2                        «override»   │
│ + collectKey(): void                                         │
│ + hasCollectedKey(): boolean                                 │
│ + applyKnockback(direction: Vector2, force?: number): void   │
│ + playHurtAnimation(): void                                  │
│ + getCurrentInput(): string                                  │
│ + clearInput(): void                                         │
│ + wasAnswerSubmitted(): boolean                              │
│ + resetAnswerSubmitted(): void                               │
└──────────────────────────────────────────────────────────────┘
```

---

### Enemy (abstract)
**File:** `src/Entities/Enemy.ts`
**Extends:** LivingEntity

```
┌──────────────────────────────────────────────────────────────┐
│                      Enemy «abstract»                        │
├──────────────────────────────────────────────────────────────┤
│ # attackRange: number                                        │
│ # activeEquation: Equation | null = null                     │
│ # speed: number                                              │
│ # damage: number                                             │
│ # grid: Grid | null = null                                   │
│ # cachedPathTarget: Vector2 | null = null                    │
│ # recalculatePathTimer: number = 0                           │
│ # pathRecalculateInterval: number = 0.3         «readonly»   │
│ # freezeTimer: number = 0                                    │
├──────────────────────────────────────────────────────────────┤
│ + constructor(position: Vector2, velocity: Vector2,          │
│               width: number, height: number, maxHealth: number, │
│               attackRange: number, speed: number, damage: number) │
│ + setGrid(grid: Grid): void                                  │
│ + freeze(durationMs: number): void                           │
│ + isFrozen(): boolean                                        │
│ # updateFreeze(deltaTime: number): void                      │
│ # findPathAroundObstacle(targetPosition: Vector2): Vector2   │
│ # moveTowardsWithCollision(target: Vector2, speed: number): number │
│ + update(_delta: number): void                               │
│ + validateAnswer(playerInput: string): boolean               │
│ + assignEquation(eq: Equation): void                         │
│ + render(ctx: CanvasRenderingContext2D): void   «override»   │
│ + pursue(targetPosition: Vector2): void         «abstract»   │
└──────────────────────────────────────────────────────────────┘
```

---

### Skeleton
**File:** `src/Entities/Skeleton.ts`
**Extends:** Enemy

```
┌──────────────────────────────────────────────────────────────┐
│                        Skeleton                              │
├──────────────────────────────────────────────────────────────┤
│ - sprite: Sprite                                             │
│ - frameTimer: number = 0                                     │
│ - frameDuration: number = 0.12                  «readonly»   │
│ - currentAction: string = 'idle'                             │
│ - sourceFrameWidth: number = 100                «readonly»   │
│ - zoomSize: number = 64                         «readonly»   │
│ - currentFrame: number = 0                                   │
│ - facingRight: boolean = false                               │
├──────────────────────────────────────────────────────────────┤
│ + constructor(position: Vector2)                             │
│ + update(deltaTime: number): void               «override»   │
│ + pursue(targetPosition: Vector2): void         «override»   │
│ + takeDamage(amount: number): void              «override»   │
│ - playAnimation(deltaTime: number, startFrame: number,       │
│                 endFrame: number, loop: boolean): boolean    │
│ + render(ctx: CanvasRenderingContext2D): void   «override»   │
│ - renderHealthIndicator(ctx: CanvasRenderingContext2D): void │
│ + triggerHurt(): void                                        │
│ + triggerDeath(): void                                       │
│ + triggerAttack(): void                                      │
└──────────────────────────────────────────────────────────────┘
```

---

### SkeletonArcher
**File:** `src/Entities/SkeletonArcher.ts`
**Extends:** Enemy

```
┌──────────────────────────────────────────────────────────────┐
│                     SkeletonArcher                           │
├──────────────────────────────────────────────────────────────┤
│ - sprite: Sprite                                             │
│ - frameTimer: number = 0                                     │
│ - frameDuration: number = 0.12                  «readonly»   │
│ - currentAction: string = 'idle'                             │
│ - attackCooldown: number = 4000                              │
│ - lastAttackTime: number = 0                                 │
│ - sourceFrameWidth: number = 100                «readonly»   │
│ - zoomSize: number = 64                         «readonly»   │
│ - currentFrame: number = 0                                   │
│ - facingRight: boolean = false                               │
├──────────────────────────────────────────────────────────────┤
│ + constructor(position: Vector2)                             │
│ + update(deltaTime: number): void               «override»   │
│ + pursue(targetPosition: Vector2): void         «override»   │
│ + isInRange(targetPosition: Vector2): boolean                │
│ - hasLineOfSight(targetPosition: Vector2): boolean           │
│ + canAttack(currentTime: number): boolean                    │
│ + fireArrow(targetPosition: Vector2, currentTime: number): Arrow | null │
│ + takeDamage(amount: number): void              «override»   │
│ - playAnimation(deltaTime: number, startFrame: number,       │
│                 endFrame: number, loop: boolean): boolean    │
│ + render(ctx: CanvasRenderingContext2D): void   «override»   │
│ + triggerHurt(): void                                        │
│ + triggerDeath(): void                                       │
└──────────────────────────────────────────────────────────────┘
```

---

### ArmoredSkeleton
**File:** `src/Entities/ArmoredSkeleton.ts`
**Extends:** Enemy

```
┌──────────────────────────────────────────────────────────────┐
│                    ArmoredSkeleton                           │
├──────────────────────────────────────────────────────────────┤
│ - sprite: Sprite                                             │
│ - frameTimer: number = 0                                     │
│ - frameDuration: number = 0.12                  «readonly»   │
│ - currentAction: string = 'idle'                             │
│ - sourceFrameWidth: number = 100                «readonly»   │
│ - zoomSize: number = 64                         «readonly»   │
│ - currentFrame: number = 0                                   │
│ - facingRight: boolean = false                               │
├──────────────────────────────────────────────────────────────┤
│ + constructor(position: Vector2)                             │
│ + update(deltaTime: number): void               «override»   │
│ + pursue(targetPosition: Vector2): void         «override»   │
│ + takeDamage(amount: number): void              «override»   │
│ - playAnimation(deltaTime: number, startFrame: number,       │
│                 endFrame: number, loop: boolean): boolean    │
│ + render(ctx: CanvasRenderingContext2D): void   «override»   │
│ - renderHealthIndicator(ctx: CanvasRenderingContext2D): void │
│ + triggerHurt(): void                                        │
│ + triggerDeath(): void                                       │
│ + triggerAttack(): void                                      │
└──────────────────────────────────────────────────────────────┘
```

---

### Blob
**File:** `src/Entities/Blob.ts`
**Extends:** Enemy

```
┌──────────────────────────────────────────────────────────────┐
│                          Blob                                │
├──────────────────────────────────────────────────────────────┤
│ - sprite: Sprite                                             │
│ - frameTimer: number = 0                                     │
│ - frameDuration: number = 0.12                  «readonly»   │
│ - sourceFrameWidth: number = 100                «readonly»   │
│ - zoomSize: number                                           │
│ - blobSize: 'large' | 'small'                   «readonly»   │
│ - childBlobs: Blob[] = []                                    │
│ - currentAction: string = 'idle'                             │
│ - facingRight: boolean = false                               │
├──────────────────────────────────────────────────────────────┤
│ + constructor(position: Vector2, size?: 'large' | 'small')   │
│ + update(deltaTime: number): void               «override»   │
│ + pursue(targetPosition: Vector2): void         «override»   │
│ + takeDamage(amount: number): void              «override»   │
│ + getChildBlobs(): Blob[]                                    │
│ - playAnimation(deltaTime: number, startFrame: number,       │
│                 endFrame: number, loop: boolean): boolean    │
│ + render(ctx: CanvasRenderingContext2D): void   «override»   │
│ + triggerHurt(): void                                        │
│ + triggerDeath(): void                                       │
│ + triggerAttack01(): void                                    │
│ + triggerAttack02(): void                                    │
└──────────────────────────────────────────────────────────────┘
```

---

### Boss
**File:** `src/Entities/Boss.ts`
**Extends:** Enemy

```
┌──────────────────────────────────────────────────────────────┐
│                          Boss                                │
├──────────────────────────────────────────────────────────────┤
│ - sprite: Sprite                                             │
│ - frameTimer: number = 0                                     │
│ - frameDuration: number = 0.12                  «readonly»   │
│ - sourceFrameWidth: number = 100                «readonly»   │
│ - zoomSize: number = 80                         «readonly»   │
│ - currentAction: string = 'idle'                             │
│ - currentFrame: number = 0                                   │
│ - dashCooldown: number = 5                                   │
│ - isDashing: boolean = false                                 │
│ - normalSpeed: number = 0.5                                  │
│ - dashSpeed: number = 3                                      │
│ - hasTriggeredHalfHealth: boolean = false                    │
│ - halfHealthState: string = 'none'                           │
│ - halfHealthTimer: number = 0                                │
│ - hideEquation: boolean = false                              │
│ - screenShakeActive: boolean = false                         │
│ - screenShakeTimer: number = 0                               │
│ - screenShakeMaxDuration: number = 1.5          «readonly»   │
│ - screenShakeIntensity: number = 5                           │
│ - facingRight: boolean = false                               │
├──────────────────────────────────────────────────────────────┤
│ + constructor(position: Vector2)                             │
│ + update(deltaTime: number): void               «override»   │
│ + pursue(targetPosition: Vector2): void         «override»   │
│ + getHitPoints(): number                                     │
│ + takeDamage(amount: number): void              «override»   │
│ - playAnimation(deltaTime: number, startFrame: number,       │
│                 endFrame: number, loop: boolean): boolean    │
│ + render(ctx: CanvasRenderingContext2D): void   «override»   │
│ - renderHealthIndicator(ctx: CanvasRenderingContext2D): void │
│ + triggerHurt(): void                                        │
│ - triggerDash(): void                                        │
│ + isScreenShakeActive(): boolean                             │
│ + getScreenShakeIntensity(): number                          │
│ + triggerDeath(): void                                       │
│ + triggerAttack(): void                                      │
└──────────────────────────────────────────────────────────────┘
```

---

### Arrow
**File:** `src/Entities/Arrow.ts`
**Extends:** Entity

```
┌──────────────────────────────────────────────────────────────┐
│                         Arrow                                │
├──────────────────────────────────────────────────────────────┤
│ - sprite: Sprite                                             │
│ - direction: Vector2                                         │
│ - startPosition: Vector2                                     │
│ - speed: number = 3                                          │
│ - damage: number                                             │
│ - distanceTraveled: number = 0                               │
│ - isActive: boolean = true                                   │
│ - rotation: number = 0                                       │
│ - minDistanceForCollision: number = 1.5         «readonly»   │
│ - grid: Grid | null = null                                   │
│ - wallHitCount: number = 0                                   │
│ - ageMs: number = 0                                          │
│ - minCollisionAgeMs: number = 350               «readonly»   │
│ - despawnReason: string | null = null                        │
│ - sourceEnemy: Enemy | null = null                           │
├──────────────────────────────────────────────────────────────┤
│ + constructor(position: Vector2, targetPosition: Vector2,    │
│               damage?: number)                               │
│ + setGrid(grid: Grid): void                                  │
│ + setSourceEnemy(enemy: Enemy): void                         │
│ + getSourceEnemy(): Enemy | null                             │
│ + update(deltaTime: number): void                            │
│ + render(ctx: CanvasRenderingContext2D): void   «override»   │
│ + shouldRemove(): boolean                                    │
│ + getDamage(): number                                        │
│ + getIsActive(): boolean                                     │
│ + canCollide(): boolean                                      │
│ + getTipPosition(): Vector2                                  │
│ + deactivate(reason?: string): void                          │
│ + getDespawnReason(): string | null                          │
└──────────────────────────────────────────────────────────────┘
```

---

### AttackEffect
**File:** `src/Entities/AttackEffect.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                      AttackEffect                            │
├──────────────────────────────────────────────────────────────┤
│ - sprite: Sprite                                             │
│ - position: Vector2                                          │
│ - frameTimer: number = 0                                     │
│ - frameDuration: number = 0.08                  «readonly»   │
│ - currentFrame: number = 0                                   │
│ - totalFrames: number = 8                       «readonly»   │
│ - frameWidth: number = 100                      «readonly»   │
│ - frameHeight: number = 100                     «readonly»   │
│ - isFinished: boolean = false                                │
├──────────────────────────────────────────────────────────────┤
│ + constructor(position: Vector2)                             │
│ + update(deltaTime: number): void                            │
│ + render(ctx: CanvasRenderingContext2D): void                │
│ + isDone(): boolean                                          │
└──────────────────────────────────────────────────────────────┘
```

---

### Chest
**File:** `src/Entities/Chest.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                         Chest                                │
├──────────────────────────────────────────────────────────────┤
│ - position: Vector2                                          │
│ - opened: boolean = false                                    │
│ - keyCollected: boolean = false                              │
│ - closedImage: HTMLImageElement                              │
│ - openedImage: HTMLImageElement                              │
│ - keyImage: HTMLImageElement                                 │
│ - keyAnimationTimer: number = 0                              │
│ - keyAnimationDuration: number = 1000           «readonly»   │
│ - player: Player | null = null                               │
├──────────────────────────────────────────────────────────────┤
│ + constructor(position: Vector2)                             │
│ + isOpen(): boolean                                          │
│ + update(delta: number, player: Player, canOpen?: boolean): void │
│ + render(ctx: CanvasRenderingContext2D, tileSize: number): void │
└──────────────────────────────────────────────────────────────┘
```

---

### Door
**File:** `src/Entities/Door.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                          Door                                │
├──────────────────────────────────────────────────────────────┤
│ - position: Vector2                                          │
│ - playerEntered: boolean = false                             │
├──────────────────────────────────────────────────────────────┤
│ + constructor(position: Vector2)                             │
│ + update(player: Player): void                               │
│ + hasPlayerEntered(): boolean                                │
└──────────────────────────────────────────────────────────────┘
```

---

### Spawner
**File:** `src/Entities/Spawner.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                        Spawner                               │
├──────────────────────────────────────────────────────────────┤
│ - playerSpawned: boolean = false                             │
│ - spawnInterval: number                                      │
│ - remainingEnemySpawns: number                               │
│ - keyListener: KeyListener                                   │
│ - playerSpawnPosition: Vector2                               │
│ - grid: Grid                                                 │
│ - minDistance: number = 4                                    │
│ - maxDistance: number = 8                                    │
├──────────────────────────────────────────────────────────────┤
│ + constructor(spawnInterval: number, remainingEnemySpawns: number, │
│               keyListener: KeyListener, playerSpawnPosition: Vector2, │
│               grid: Grid, minDistance?: number, maxDistance?: number) │
│ + getRemainingSpawns(): number                               │
│ + spawnPlayer(): Player                                      │
│ + spawnBlob(player: Player): Blob | null                     │
│ + spawnSkeleton(player: Player): Skeleton | null             │
│ + spawnSkeletonArcher(player: Player): SkeletonArcher | null │
│ + spawnArmoredSkeleton(player: Player): ArmoredSkeleton | null │
│ + spawnRandomEnemy(player: Player): Enemy | null             │
│ - getSpawnPosition(player: Player): Vector2                  │
└──────────────────────────────────────────────────────────────┘
```

---

## Utility Classes

---

### Vector2
**File:** `src/Vector2.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                        Vector2                               │
├──────────────────────────────────────────────────────────────┤
│ + x: number                                                  │
│ + y: number                                                  │
├──────────────────────────────────────────────────────────────┤
│ + constructor(x: number, y: number)                          │
│ + add(other: Vector2): Vector2                               │
│ + distanceTo(other: Vector2): number                         │
│ + scale(factor: number): Vector2                             │
│ + directionTo(other: Vector2): Vector2                       │
│ + normalize(): Vector2                                       │
│ + randomDirection(): Vector2                    «static»     │
│ + set(x: number, y: number): void                            │
│ + normalizeInPlace(): void                                   │
│ + setFromScaled(other: Vector2, factor: number): void        │
│ + addInPlace(other: Vector2): void                           │
│ + scaleInPlace(factor: number): void                         │
│ + setDirectionFromTo(from: Vector2, to: Vector2): void       │
│ + addScaledInPlace(other: Vector2, factor: number): void     │
└──────────────────────────────────────────────────────────────┘
```

---

### Grid
**File:** `src/Grid.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                          Grid                                │
├──────────────────────────────────────────────────────────────┤
│ - tileSize: number = 16                                      │
│ - columns: number                                            │
│ - rows: number                                               │
│ - width: number                                              │
│ - height: number                                             │
│ - collision: number[]                                        │
├──────────────────────────────────────────────────────────────┤
│ + constructor(columns: number, rows: number, collision: number[]) │
│ + getTileSize(): number                                      │
│ + getCollision(col: number, row: number): boolean            │
│ + getColumns(): number                                       │
│ + getRows(): number                                          │
│ + getWidth(): number                                         │
│ + getHeight(): number                                        │
└──────────────────────────────────────────────────────────────┘
```

---

### KeyListener
**File:** `src/KeyListener.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                      KeyListener                             │
├──────────────────────────────────────────────────────────────┤
│ + KEY_ENTER: string                       «static readonly»  │
│ + KEY_SHIFT_LEFT: string                  «static readonly»  │
│ + KEY_SHIFT_RIGHT: string                 «static readonly»  │
│ + KEY_CTRL_LEFT: string                   «static readonly»  │
│ + KEY_CTRL_RIGHT: string                  «static readonly»  │
│ + KEY_ALT_LEFT: string                    «static readonly»  │
│ + KEY_ALT_RIGHT: string                   «static readonly»  │
│ + KEY_ESC: string                         «static readonly»  │
│ + KEY_SPACE: string                       «static readonly»  │
│ + KEY_LEFT: string                        «static readonly»  │
│ + KEY_UP: string                          «static readonly»  │
│ + KEY_RIGHT: string                       «static readonly»  │
│ + KEY_DOWN: string                        «static readonly»  │
│ + KEY_DEL: string                         «static readonly»  │
│ + KEY_BACKSPACE: string                   «static readonly»  │
│ + KEY_0-9: string                         «static readonly»  │
│ + KEY_A-Z: string                         «static readonly»  │
│ ... (additional key constants)                               │
├──────────────────────────────────────────────────────────────┤
│ - keyDown: Record<string, boolean>                           │
│ - keyPressedQueried: Record<string, boolean>                 │
├──────────────────────────────────────────────────────────────┤
│ + constructor()                                              │
│ + isKeyDown(keyCode: string): boolean                        │
│ + keyPressed(keyCode: string): boolean                       │
└──────────────────────────────────────────────────────────────┘
```

---

### Sprite
**File:** `src/Sprite.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                         Sprite                               │
├──────────────────────────────────────────────────────────────┤
│ + x: number                                                  │
│ + y: number                                                  │
│ + width: number                                              │
│ + height: number                                             │
│ + image: HTMLImageElement                                    │
├──────────────────────────────────────────────────────────────┤
│ + constructor(x: number, y: number, width: number,           │
│               height: number, image: HTMLImageElement)       │
└──────────────────────────────────────────────────────────────┘
```

---

### CanvasRenderer
**File:** `src/CanvasRenderer.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                     CanvasRenderer                           │
├──────────────────────────────────────────────────────────────┤
│ - getCanvasContext(canvas): CanvasRenderingContext2D «static»│
│ + fillCanvas(canvas, colour?): void             «static»     │
│ + loadNewImage(source): HTMLImageElement        «static»     │
│ + drawImage(canvas, image, dx, dy): void        «static»     │
│ + drawSprite(canvas, image, sx, sy, sw, sh,     «static»     │
│              dx, dy, dw, dh): void                           │
│ + clearCanvas(canvas): void                     «static»     │
│ + writeText(canvas, text, x, y, alignment?,     «static»     │
│             fontFamily?, fontSize?, color?): void            │
│ + drawCircle(canvas, centerX, centerY,          «static»     │
│              radius, color?): void                           │
│ + drawRectangle(canvas, dx, dy, width,          «static»     │
│                 height, color?): void                        │
│ + fillCircle(canvas, centerX, centerY,          «static»     │
│              radius, color?): void                           │
│ + fillRectangle(canvas, dx, dy, width,          «static»     │
│                 height, color?): void                        │
│ + strokeRectangle(canvas, dx, dy, width,        «static»     │
│                   height, color?): void                      │
└──────────────────────────────────────────────────────────────┘
```

---

### CollisionDetection
**File:** `src/CollisionDetection.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                   CollisionDetection                         │
├──────────────────────────────────────────────────────────────┤
│ + checkAABBCollision(pos1, size1, pos2, size2): boolean «static» │
│ + checkCircleCollision(pos1, radius1,           «static»     │
│                        pos2, radius2): boolean               │
│ + checkCircleBoxCollision(circlePos, radius,    «static»     │
│                           boxPos, boxSize): boolean          │
│ + getMinimumTranslationVector(pos1, size1,      «static»     │
│                               pos2, size2): Vector2 | null   │
└──────────────────────────────────────────────────────────────┘
```

---

### BoundingBox
**File:** `src/CollisionDetection.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                      BoundingBox                             │
├──────────────────────────────────────────────────────────────┤
│ + left: number                                  «readonly»   │
│ + right: number                                 «readonly»   │
│ + top: number                                   «readonly»   │
│ + bottom: number                                «readonly»   │
├──────────────────────────────────────────────────────────────┤
│ + constructor(position: Vector2, width: number, height: number) │
│ + intersects(other: BoundingBox): boolean                    │
│ + getCenter(): Vector2                                       │
│ + getWidth(): number                                         │
│ + getHeight(): number                                        │
└──────────────────────────────────────────────────────────────┘
```

---

### Circle
**File:** `src/CollisionDetection.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                         Circle                               │
├──────────────────────────────────────────────────────────────┤
│ + center: Vector2                               «readonly»   │
│ + radius: number                                «readonly»   │
├──────────────────────────────────────────────────────────────┤
│ + constructor(center: Vector2, radius: number)               │
│ + intersectsCircle(other: Circle): boolean                   │
│ + intersectsBoundingBox(box: BoundingBox): boolean           │
└──────────────────────────────────────────────────────────────┘
```

---

### DrawingCanvas
**File:** `src/DrawingCanvas.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                     DrawingCanvas                            │
├──────────────────────────────────────────────────────────────┤
│ - canvas: HTMLCanvasElement                                  │
│ - ctx: CanvasRenderingContext2D                              │
│ - isDrawing: boolean = false                                 │
│ - strokes: Vector2[][] = []                                  │
│ - currentStroke: Vector2[] = []                              │
│ - width: number = 150                           «readonly»   │
│ - height: number = 150                          «readonly»   │
│ - padding: number = 10                          «readonly»   │
│ - recognizedDigit: string | null = null                      │
│ - submitCallback: ((digit: string) => void) | null = null    │
├──────────────────────────────────────────────────────────────┤
│ + constructor(canvas: HTMLCanvasElement)                     │
│ - setupEventListeners(): void                                │
│ - onDrawStart(e: MouseEvent): void                           │
│ - onDrawMove(e: MouseEvent): void                            │
│ - onDrawEnd(): void                                          │
│ - getDrawingPosition(e: MouseEvent): Vector2 | null          │
│ - redraw(): void                                             │
│ - recognizeDigit(): void                                     │
│ - simpleDigitRecognition(): string | null                    │
│ - normalizeStroke(stroke: Vector2[]): Vector2[]              │
│ - resampleStroke(stroke: Vector2[], numPoints: number): Vector2[] │
│ - compareStrokes(stroke1: Vector2[], stroke2: Vector2[]): number │
│ - getDigitTemplate(digit: string): Vector2[]                 │
│ - createCircleTemplate(): Vector2[]                          │
│ - createLineTemplate(x1, y1, x2, y2): Vector2[]              │
│ - createTemplate(coords: number[][]): Vector2[]              │
│ + clear(): void                                              │
│ + render(): void                                             │
│ + setSubmitCallback(callback: (digit: string) => void): void │
│ + isInsideDrawingArea(x: number, y: number): boolean         │
└──────────────────────────────────────────────────────────────┘
```

---

## Math Logic Classes

---

### Equation
**File:** `src/MathLogic/Equation.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                        Equation                              │
├──────────────────────────────────────────────────────────────┤
│ - displayString: string                                      │
│ - numericSolution: number                                    │
│ - complexityScore: number                                    │
├──────────────────────────────────────────────────────────────┤
│ + constructor(displayString: string, numericSolution: number,│
│               complexityScore: number)                       │
│ + validateAnswer(playerInput: string): boolean               │
│ + getSolution(): number                                      │
│ + getDisplayString(): string                                 │
│ + getComplexityScore(): number                               │
└──────────────────────────────────────────────────────────────┘
```

---

### EquationGenerator
**File:** `src/MathLogic/EquationGenerator.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                   EquationGenerator                          │
├──────────────────────────────────────────────────────────────┤
│ + OPERATORS: readonly ['+', '-']                «exported»   │
├──────────────────────────────────────────────────────────────┤
│ + generateEquation(floorDifficulty: number,     «static»     │
│                    ops: typeof OPERATORS): Equation          │
│ - randomInt(min: number, max: number): number   «static»     │
└──────────────────────────────────────────────────────────────┘
```

---

## Entry Point

---

### app.ts
**File:** `src/app.ts`

```
┌──────────────────────────────────────────────────────────────┐
│                         app.ts                               │
├──────────────────────────────────────────────────────────────┤
│ Creates canvas element (608x448)                             │
│ Instantiates SceneGame                                       │
│ Wires credits button click handler                           │
│ Starts game on window load                                   │
└──────────────────────────────────────────────────────────────┘
```


