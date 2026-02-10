# Game Mechanics Documentation

## Controls (Constrained Building System)

The game uses a **constrained movement system** where the player can only move up and right. This creates a deliberate, sequential building flow from left to right.

| Key | Action | Condition |
|-----|--------|-----------|
| Space | Move up one cell | Only on empty spots (not on buildings) |
| Right Arrow | Move right one cell | 80ms debounce |
| Tab | Move right one cell (alternative) | 80ms debounce |
| Enter | Build and move to next ground spot | Any time |
| X | Undo last building | Only once per building |

## Movement System (game.js:75-100)

### Debouncing
```javascript
this.moveDelay = 80;      // Milliseconds between moves
this.lastMoveTime = 0;    // Last movement timestamp
```

### Movement Constraints
- **No left movement** - Player can only progress rightward
- **No down movement** - Player uses Enter to return to ground after building
- **No building traversal** - Cannot move up while on an existing building
- Space only works on empty grid cells

### Grid Boundaries
- X: 0 to gridWidth-1 (0-39)
- Y: 0 to gridHeight-1 (0-19)
- Position clamped with `Math.max/min`

## Building Placement System

### Selection Rectangle (game.js:199-233)

Selection is defined by two points:
- `anchorPos` - Starting corner (always at ground level, set after each build)
- `meeplePos` - Current corner (player can only move up and right from anchor)

Rectangle calculated as:
```javascript
const minX = this.anchorPos.x;           // Anchor is always left edge
const maxX = this.meeplePos.x;           // Meeple is always right edge
const minY = this.meeplePos.y;           // Meeple Y is top
const maxY = this.gridHeight - 1;        // Always extends to ground
```

**Key difference from old system**: Selection always extends from anchor to ground, simplifying the building shape calculation.

### Building Type Determination (game.js:235-245)

Type is auto-selected based on selection dimensions:

| Condition | Type |
|-----------|------|
| height > width * 2 | Tower |
| width > height * 2 | Wall |
| width >= 3 AND height >= 3 | Castle |
| Default | Wall |

### Placement Validation (game.js:261-280)

Two rules must be satisfied:

1. **Ground Contact**: Building must touch ground row
   ```javascript
   if (y + height < this.gridHeight) return false;
   ```

2. **No Overlap**: No intersection with existing buildings
   ```javascript
   if (x < bx + bw && x + width > bx && y < by + bh && y + height > by) {
       return false;
   }
   ```

### Placement Flow (game.js:282-320)

1. Calculate selection bounds (anchor to meeple, extending to ground)
2. Validate placement (shake camera if invalid)
3. Determine building type
4. Add building to `this.buildings[]`
5. **Track for undo**: Set `lastBuilding` and `canUndo = true`
6. Redraw all buildings
7. Find next available ground spot with `findNextAvailableGroundX()`
8. Move meeple to that spot, reset anchor
9. Redraw selection and meeple

## Undo System (game.js:123-144)

### Single Undo Constraint
The player can only undo their **most recent** building, and only **once**:

```javascript
this.lastBuilding = null;  // Reference to last placed building
this.canUndo = false;      // Flag, set true after placing, false after undo
```

### Undo Flow (`undoLastBuilding()`)
1. Check if undo is allowed (`canUndo && lastBuilding`)
2. If not allowed, shake camera as feedback
3. Remove last building from array
4. Redraw buildings
5. Move to next available ground spot **starting from the deleted building's X position**
6. Clear undo state (`lastBuilding = null`, `canUndo = false`)

## Finding Next Available Spot (game.js:146-168)

### `findNextAvailableGroundX(startX)`
Scans rightward from `startX` to find first empty ground cell:
```javascript
for (let x = startX; x < this.gridWidth; x++) {
    if (!this.isOnBuilding(x, this.gridHeight - 1)) {
        return x;
    }
}
```

### `moveToNextAvailableSpot(startX)`
Helper that:
1. Finds next available X
2. Sets meeple and anchor to that position at ground level
3. Redraws selection and meeple

## Design Philosophy

The constrained system creates a **linear city-building experience**:
- Player builds from left to right
- Each building is a commitment (only one undo)
- No backtracking encourages planning ahead
- Simple controls (up, right, enter) make it accessible
