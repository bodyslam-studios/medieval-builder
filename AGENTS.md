# Medieval Builder - Agent Guide

A 2D pixel-graphics browser game where players build medieval structures on a grid-based landscape using keyboard controls.

## Quick Start

```bash
just serve    # Start local server
just open     # Open in browser (localhost:3000)
```

## Technology Stack

| Component | Technology |
|-----------|------------|
| Game Engine | Phaser 3.60.0 (CDN) |
| Language | Vanilla JavaScript (ES6) |
| Styling | CSS3 |
| Task Runner | just |
| Server | npx serve |

## Project Structure

```
medieval-meet/
├── index.html      # Entry point, loads Phaser CDN and game.js
├── game.js         # All game logic (single GameScene class)
├── style.css       # Page layout and game container styling
├── justfile        # Development commands
├── .agents/
│   └── resources/
│       ├── architecture.md    # Detailed architecture documentation
│       ├── game-mechanics.md  # Building system and controls
│       └── rendering.md       # Graphics and drawing system
└── .claude/
    ├── settings.json              # Hook configuration
    └── skills/
        └── update-docs/SKILL.md   # Documentation updater skill
```

## Architecture Overview

The game uses a **single-scene architecture** with one main class `GameScene` extending `Phaser.Scene`. All game logic, rendering, and input handling is contained within `game.js`.

### Core Systems

1. **Grid System** - 40x20 cell grid, 32px per cell (1280x640 canvas)
2. **Meeple System** - Player cursor for navigation and building placement
3. **Building System** - Three types: Tower, Wall, Castle (determined by selection dimensions)
4. **Rendering System** - Layered graphics using Phaser Graphics objects

## Detailed Resources

| Resource | Description |
|----------|-------------|
| [Architecture](.agents/resources/architecture.md) | Class structure, state management, game loop |
| [Game Mechanics](.agents/resources/game-mechanics.md) | Controls, building placement, validation rules |
| [Rendering](.agents/resources/rendering.md) | Drawing layers, building sprites, color palette |

## Key Concepts for Agents

### State Management
- `this.buildings[]` - Array of placed building objects
- `this.meeplePos` - Current cursor position {x, y}
- `this.anchorPos` - Selection start point (fixed at ground level)
- `this.lastBuilding` - Reference to most recent building (for undo)
- `this.canUndo` - Boolean flag allowing single undo per building

### Building Placement Flow (Constrained)
The game uses a **constrained building system** where:
1. Player starts at bottom-left
2. Can only move **up** (Space) and **right** (Right arrow/Tab)
3. Selection always extends from anchor (ground level) to meeple position
4. Press **Enter** to build and auto-move to next available ground spot
5. **X** undoes the last building (once only), returns to that position

### Input Keys
| Key | Action |
|-----|--------|
| Space | Move up (only on empty spots) |
| Right Arrow / Tab | Move right |
| Enter | Build and move to next available ground spot |
| X | Undo last building (single undo only) |

## Common Tasks

### Adding a New Building Type
1. Add color to `this.colors` in `create()` (game.js:22-33)
2. Add case to `getBuildingType()` (game.js:300-310)
3. Create `drawNewType()` method following pattern of `drawTower/Wall/Castle`
4. Add case to `drawBuilding()` switch statement (game.js:420-430)

### Adding a New Input Key
1. Add key binding in `create()` (game.js:47-52)
2. Prevent default browser behavior if needed (game.js:58-64)
3. Handle key in `update()` (game.js:75-110)
4. Update instruction text (game.js:66-72)

### Modifying the Grid
1. Update `gridWidth`/`gridHeight`/`cellSize` in `create()` (game.js:10-13)
2. Update canvas dimensions in config (game.js:577-578)

### Adding New Visual Elements
1. Create new graphics layer in `create()` (game.js:36-39)
2. Add draw method following existing patterns
3. Call draw method at appropriate point in game loop

## Documentation Workflow

This project uses a self-updating documentation system. At the end of each coding session:

1. **Run `/update-docs`** - Invokes the documentation updater skill
2. **Reflect** - The skill prompts you to think about what was difficult
3. **Update** - Documentation is updated based on session learnings

The hook in `.claude/settings.json` will remind you to run this before ending your session.

### Why This Matters
- Documentation stays current with the codebase
- Future sessions start with better context
- Common pain points get documented as they're discovered
- The "where to look" guidance improves over time
