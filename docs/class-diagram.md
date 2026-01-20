# Class Diagram - Tower Defense Math Game

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                    CORE                                          │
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
              └─────────────┘             └────────┬────────┘           └─────────────────┘
                                                   │
              ┌─────────────┐             ┌────────▼────────┐           ┌─────────────────┐
              │SceneCredits │             │    SceneWin     │           │LeaderboardScene │
              └─────────────┘             └─────────────────┘           └─────────────────┘


┌─────────────────────────────────────────────────────────────────────────────────┐
│                                  ENTITIES                                        │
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
                     │
    ┌────────────────┼────────────────┬────────────────┬────────────────┐
    │                │                │                │                │
┌───▼───┐      ┌─────▼─────┐    ┌─────▼─────┐   ┌──────▼──────┐   ┌─────▼─────┐
│ Blob  │      │ Skeleton  │    │SkeletonAr │   │ArmoredSkel  │   │   Boss    │
└───────┘      └───────────┘    │   cher    │   │   eton      │   └───────────┘
                                └───────────┘   └─────────────┘


┌─────────────────────────────────────────────────────────────────────────────────┐
│                              GAME OBJECTS                                        │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│    Chest    │      │    Door     │      │   Spawner   │
└─────────────┘      └─────────────┘      └─────────────┘


┌─────────────────────────────────────────────────────────────────────────────────┐
│                              FLOOR DATA                                          │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│ TowerFloor1 │      │ TowerFloor2 │      │ TowerFloor3 │
└─────────────┘      └─────────────┘      └─────────────┘


┌─────────────────────────────────────────────────────────────────────────────────┐
│                              MATH LOGIC                                          │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐      ┌───────────────────┐
│  Equation   │◄─────│EquationGenerator  │
└─────────────┘      └───────────────────┘


┌─────────────────────────────────────────────────────────────────────────────────┐
│                              UTILITIES                                           │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│   Vector2   │  │   Sprite    │  │    Grid     │  │ KeyListener │  │CanvasRender │
└─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘

┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│ Collision   │  │ Leaderboard │  │AscensionSta │
│ Detection   │  │             │  │     te      │
└─────────────┘  └─────────────┘  └─────────────┘


┌─────────────────────────────────────────────────────────────────────────────────┐
│                              RELATIONSHIPS                                       │
└─────────────────────────────────────────────────────────────────────────────────┘

Level ──────► Player (1)
Level ──────► Enemy[] (many)
Level ──────► Arrow[] (many)
Level ──────► AttackEffect[] (many)
Level ──────► Chest (1)
Level ──────► Door (1)
Level ──────► Grid (1)
Level ──────► FloorData (1)

Enemy ──────► Equation (1)
Enemy ──────► Grid (1)

Player ──────► Grid (1)
Player ──────► KeyListener (1)

SkeletonArcher ──────► Arrow (creates)
Blob ──────► Blob[] (spawns children)

SceneGame ──────► Scene (current)
SceneGame ──────► KeyListener (1)
```

## Class Descriptions

### Core Classes
- **Game**: Abstract base class for game loop
- **SceneGame**: Main game controller, manages scene transitions
- **Scene**: Abstract base class for all game scenes

### Scenes
- **SceneStart**: Title/start screen
- **Level**: Main gameplay scene with enemies and player
- **SceneLose**: Game over screen
- **SceneWin**: Victory screen
- **SceneCredits**: Credits display
- **LeaderboardScene**: High scores display

### Entity Hierarchy
- **Entity**: Base class with position, velocity, dimensions
- **LivingEntity**: Adds health system
- **Player**: Player-controlled mage character
- **Enemy**: Base enemy class with pathfinding and equations
- **Blob**: Slime enemy that splits into smaller blobs
- **Skeleton**: Basic melee skeleton
- **SkeletonArcher**: Ranged skeleton that fires arrows
- **ArmoredSkeleton**: Tougher skeleton with more HP
- **Boss**: Final boss with special attacks

### Projectiles & Effects
- **Arrow**: Projectile fired by SkeletonArcher
- **AttackEffect**: Visual effect when player attacks

### Game Objects
- **Chest**: Contains key, opens when enemies defeated
- **Door**: Level exit, requires key
- **Spawner**: Enemy spawning logic

### Floor Data
- **TowerFloor1/2/3**: Map collision and background data

### Math System
- **Equation**: Math problem with answer validation
- **EquationGenerator**: Creates random equations

### Utilities
- **Vector2**: 2D vector math
- **Sprite**: Sprite sheet handling
- **Grid**: Tile-based collision grid
- **KeyListener**: Keyboard input handling
- **CanvasRenderer**: Canvas drawing utilities
- **CollisionDetection**: Collision checking utilities
