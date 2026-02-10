# Rendering Documentation

## Color Palette (game.js:22-33)

```javascript
this.colors = {
    sky: 0x87CEEB,        // Light blue background
    grass: 0x4CAF50,      // Green ground row
    grid: 0x6B8E6B,       // Grid line color
    meeple: 0xD2691E,     // Chocolate brown (meeple body)
    selection: 0xFFD700,  // Gold (valid selection)
    tower: 0x808080,      // Gray (tower body)
    wall: 0x696969,       // Dim gray (wall body)
    castle: 0xA0A0A0,     // Light gray (castle body)
    roof: 0x8B4513,       // Saddle brown (roofs, doors)
    invalid: 0xFF6B6B    // Red (invalid selection)
};
```

Additional colors used inline:
- `0xFFDBB4` - Skin tone (meeple head)
- `0x000000` - Black (meeple eyes)
- `0x4A90D9` - Blue (windows)
- `0x404040` - Dark gray (outlines)
- `0x505050` - Medium gray (stone pattern)
- `0x303030` - Very dark gray (gate arch)

## Graphics Layers

Rendering order (back to front):
1. `backgroundGraphics` - Sky, grass, grid
2. `buildingGraphics` - All placed structures
3. `selectionGraphics` - Current selection rectangle
4. `meepleGraphics` - Player cursor

## Background Drawing (game.js:201-236)

### Sky
```javascript
g.fillStyle(this.colors.sky);
g.fillRect(0, 0, this.gridWidth * this.cellSize, this.gridHeight * this.cellSize);
```

### Grass Row
Bottom row only (y = gridHeight - 1):
```javascript
g.fillRect(0, (this.gridHeight - 1) * this.cellSize,
           this.gridWidth * this.cellSize, this.cellSize);
```

### Grid Lines
- Opacity: 0.3
- Line width: 1px
- Vertical and horizontal lines at cell boundaries

## Meeple Sprite (game.js:238-259)

Simple character composed of:
1. **Body** - Brown rectangle with padding
2. **Head** - Skin-colored circle (radius 6px)
3. **Eyes** - Two black circles (radius 1px each)

Position calculated from grid coordinates:
```javascript
const x = this.meeplePos.x * this.cellSize;
const y = this.meeplePos.y * this.cellSize;
```

## Selection Rectangle (game.js:261-298)

- **Valid placement**: Gold fill (0.3 alpha) + gold stroke (0.8 alpha)
- **Invalid placement**: Red fill (0.3 alpha) + red stroke (0.8 alpha)
- Stroke width: 2px

Includes preview text label above selection showing building type.

## Building Sprites

### Tower (game.js:433-462)

Components:
1. **Body** - Gray rectangle (80% of height)
2. **Pointed Roof** - Brown triangle (top 25%)
3. **Window** - Blue rectangle (centered, upper portion)
4. **Door** - Brown rectangle (bottom center)
5. **Outline** - Dark gray stroke

### Wall (game.js:464-510)

Components:
1. **Body** - Dim gray rectangle
2. **Battlements** - Crenellations along top edge
3. **Stone Pattern** - Horizontal lines + staggered vertical lines
4. **Outline** - Dark gray stroke

Stone pattern uses offset brick layout:
```javascript
const offsetX = (row % 2 === 0) ? 0 : stoneWidth / 2;
```

### Castle (game.js:512-571)

Components:
1. **Main Body** - Light gray rectangle (85% of height)
2. **Corner Towers** - Gray rectangles with brown pointed roofs
3. **Battlements** - Crenellations between towers
4. **Windows** - Two blue squares (upper portion)
5. **Main Gate** - Brown rectangle with dark arch
6. **Outline** - Dark gray stroke

## Canvas Configuration

```javascript
width: 1280,   // 40 cells * 32px
height: 640,   // 20 cells * 32px
pixelArt: true,
roundPixels: true
```

`pixelArt: true` enables nearest-neighbor scaling for crisp pixel graphics.

## Styling (style.css)

### Page Layout
- Dark background (#1a1a2e)
- Flexbox centering (horizontal + vertical)
- Full viewport height
- Hidden overflow

### Game Container
- 4px solid border (#4a4a6a)
- 4px border radius
- Canvas set to block display
