# Architecture Documentation

## File Structure

| File | Purpose | Lines |
|------|---------|-------|
| `index.html` | Entry point, loads Phaser CDN and game script | 15 |
| `game.js` | All game logic in single GameScene class | 588 |
| `style.css` | Page layout, centers game container | 24 |
| `justfile` | Development commands (serve, open) | 10 |

## Class Structure

### GameScene (game.js:4-572)

Single Phaser Scene containing all game logic.

```
GameScene extends Phaser.Scene
├── constructor()         # Scene key configuration
├── create()              # Initialization (grid, state, graphics, input)
├── update(time)          # Game loop (movement, building actions)
│
├── State Management
│   ├── isOnBuilding(x, y)
│   ├── undoLastBuilding()
│   ├── findNextAvailableGroundX(startX)
│   └── moveToNextAvailableSpot(startX)
│
├── Rendering
│   ├── drawBackground()
│   ├── drawMeeple()
│   ├── drawSelection()
│   ├── drawBuildings()
│   ├── drawBuilding(g, building)
│   ├── drawTower(g, x, y, w, h)
│   ├── drawWall(g, x, y, w, h)
│   └── drawCastle(g, x, y, w, h)
│
└── Building Logic
    ├── getBuildingType(width, height)
    ├── showBuildingPreview(type, x, y, w, h)
    ├── isValidPlacement(x, y, w, h)
    └── placeBuilding()
```

## Game Configuration (game.js:575-584)

```javascript
const config = {
    type: Phaser.AUTO,
    width: 1280,   // 40 cells * 32 pixels
    height: 640,   // 20 cells * 32 pixels
    parent: 'game-container',
    backgroundColor: '#87CEEB',
    scene: GameScene,
    pixelArt: true,
    roundPixels: true
};
```

## State Properties

### Grid Configuration (game.js:10-13)
```javascript
this.gridWidth = 40;      // Horizontal cells
this.gridHeight = 20;     // Vertical cells
this.cellSize = 32;       // Pixels per cell
```

### Game State (game.js:15-20)
```javascript
this.meeplePos = { x: 0, y: this.gridHeight - 1 };   // Current cursor
this.anchorPos = { x: 0, y: this.gridHeight - 1 };   // Selection anchor (always at ground)
this.buildings = [];                                   // Placed buildings
this.lastBuilding = null;                             // Most recent building (for undo)
this.canUndo = false;                                 // Single undo flag
```

### Building Object Schema
```javascript
{
    x: number,       // Grid X position (left edge)
    y: number,       // Grid Y position (top edge)
    width: number,   // Grid width in cells
    height: number,  // Grid height in cells
    type: string     // 'tower' | 'wall' | 'castle'
}
```

## Graphics Layers (game.js:36-39)

Four separate Phaser.Graphics objects for layered rendering:

1. `backgroundGraphics` - Sky, grass, grid lines (static)
2. `buildingGraphics` - All placed buildings
3. `selectionGraphics` - Current selection rectangle
4. `meepleGraphics` - Player cursor sprite

## Game Loop (game.js:75-110)

The `update(time)` method handles:

1. **Movement** (lines 77-99)
   - Debounced input (80ms delay)
   - **Right only**: Right arrow or Tab moves right
   - **Up only**: Space moves up (only on empty spots)
   - No left or down movement allowed

2. **Building Actions** (lines 102-110)
   - Enter key: `placeBuilding()` - builds and moves to next spot
   - X key: `undoLastBuilding()` - single undo only

## Initialization Flow (create method)

1. Configure grid dimensions
2. Initialize state variables
3. Define color palette
4. Create graphics objects (4 layers)
5. Draw static background
6. Draw initial meeple position
7. Set up keyboard input handlers
8. Configure movement debouncing
9. Add instruction text overlay
