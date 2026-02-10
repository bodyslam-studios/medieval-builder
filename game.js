// Medieval Builder - Game
// A 2D pixel-graphics browser game where you build medieval structures

class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    create() {
        // Grid configuration
        this.gridWidth = 40;
        this.gridHeight = 20;
        this.cellSize = 32;

        // Game state
        this.meeplePos = { x: 0, y: this.gridHeight - 1 };
        this.anchorPos = { x: 0, y: this.gridHeight - 1 };
        this.buildings = [];
        this.lastBuilding = null;  // Track last building for single undo
        this.canUndo = false;      // Can only undo once per building

        // Colors
        this.colors = {
            sky: 0x87CEEB,
            grass: 0x4CAF50,
            grid: 0x6B8E6B,
            meeple: 0xD2691E,
            selection: 0xFFD700,
            tower: 0x808080,
            wall: 0x696969,
            castle: 0xA0A0A0,
            roof: 0x8B4513,
            invalid: 0xFF6B6B
        };

        // Create graphics objects
        this.backgroundGraphics = this.add.graphics();
        this.buildingGraphics = this.add.graphics();
        this.selectionGraphics = this.add.graphics();
        this.meepleGraphics = this.add.graphics();

        // Draw static elements
        this.drawBackground();
        this.drawSelection();
        this.drawMeeple();

        // Set up keyboard input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.tabKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TAB);
        this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        this.xKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);

        // Movement debounce
        this.moveDelay = 80;
        this.lastMoveTime = 0;

        // Prevent default browser behavior for Space and Tab
        this.input.keyboard.on('keydown-SPACE', (event) => {
            event.preventDefault();
        });
        this.input.keyboard.on('keydown-TAB', (event) => {
            event.preventDefault();
        });

        // Instructions text
        this.instructionsText = this.add.text(10, 10, '', {
            fontSize: '11px',
            fill: '#ffffff',
            backgroundColor: '#00000080',
            padding: { x: 5, y: 3 }
        });
        this.updateInstructions();
    }

    updateInstructions() {
        const base = 'Space: Up | Right/Tab: Right | Enter: Build';
        const text = this.canUndo ? base + ' | X: Undo' : base;
        this.instructionsText.setText(text);
    }

    update(time) {
        // Handle movement with debounce (only right and up allowed)
        if (time > this.lastMoveTime + this.moveDelay) {
            let moved = false;
            let newX = this.meeplePos.x;
            let newY = this.meeplePos.y;

            // Right arrow or Tab: move right
            if (this.cursors.right.isDown || this.tabKey.isDown) {
                newX = Math.min(this.gridWidth - 1, this.meeplePos.x + 1);
                moved = true;
            }
            // Space: move up (only if not on a building)
            else if (this.spaceKey.isDown && !this.isOnBuilding(this.meeplePos.x, this.meeplePos.y)) {
                newY = Math.max(0, this.meeplePos.y - 1);
                moved = true;
            }

            if (moved && (newX !== this.meeplePos.x || newY !== this.meeplePos.y)) {
                this.meeplePos.x = newX;
                this.meeplePos.y = newY;
                this.lastMoveTime = time;
                this.drawSelection();
                this.drawMeeple();
            }
        }

        // Enter: Build and move to next available ground spot
        if (Phaser.Input.Keyboard.JustDown(this.enterKey)) {
            this.placeBuilding();
        }

        // X: Undo last building (only once)
        if (Phaser.Input.Keyboard.JustDown(this.xKey)) {
            this.undoLastBuilding();
        }
    }

    isOnBuilding(x, y) {
        for (const building of this.buildings) {
            if (x >= building.x && x < building.x + building.width &&
                y >= building.y && y < building.y + building.height) {
                return true;
            }
        }
        return false;
    }

    undoLastBuilding() {
        if (!this.canUndo || !this.lastBuilding) {
            // Visual feedback - can't undo
            this.cameras.main.shake(100, 0.01);
            return;
        }

        // Remove the last building
        const idx = this.buildings.indexOf(this.lastBuilding);
        if (idx !== -1) {
            this.buildings.splice(idx, 1);
        }
        this.drawBuildings();

        // Find furthest right available ground spot after the deleted building
        const afterX = this.lastBuilding.x;
        this.moveToNextAvailableSpot(afterX);

        // Clear undo state
        this.lastBuilding = null;
        this.canUndo = false;
        this.updateInstructions();
    }

    findNextAvailableGroundX(startX) {
        // Find the next available empty ground spot starting from startX
        for (let x = startX; x < this.gridWidth; x++) {
            if (!this.isOnBuilding(x, this.gridHeight - 1)) {
                return x;
            }
        }
        // If no spot found to the right, return the last column
        return this.gridWidth - 1;
    }

    moveToNextAvailableSpot(startX) {
        const nextX = this.findNextAvailableGroundX(startX);
        this.meeplePos = { x: nextX, y: this.gridHeight - 1 };
        this.anchorPos = { ...this.meeplePos };

        if (this.previewText) {
            this.previewText.destroy();
            this.previewText = null;
        }
        this.drawSelection();
        this.drawMeeple();
    }

    drawBackground() {
        const g = this.backgroundGraphics;
        g.clear();

        // Sky
        g.fillStyle(this.colors.sky);
        g.fillRect(0, 0, this.gridWidth * this.cellSize, this.gridHeight * this.cellSize);

        // Grass row at bottom
        g.fillStyle(this.colors.grass);
        g.fillRect(
            0,
            (this.gridHeight - 1) * this.cellSize,
            this.gridWidth * this.cellSize,
            this.cellSize
        );

        // Grid lines
        g.lineStyle(1, this.colors.grid, 0.3);

        // Vertical lines
        for (let x = 0; x <= this.gridWidth; x++) {
            g.beginPath();
            g.moveTo(x * this.cellSize, 0);
            g.lineTo(x * this.cellSize, this.gridHeight * this.cellSize);
            g.strokePath();
        }

        // Horizontal lines
        for (let y = 0; y <= this.gridHeight; y++) {
            g.beginPath();
            g.moveTo(0, y * this.cellSize);
            g.lineTo(this.gridWidth * this.cellSize, y * this.cellSize);
            g.strokePath();
        }
    }

    drawMeeple() {
        const g = this.meepleGraphics;
        g.clear();

        const x = this.meeplePos.x * this.cellSize;
        const y = this.meeplePos.y * this.cellSize;
        const size = this.cellSize;
        const padding = 4;

        // Body
        g.fillStyle(this.colors.meeple);
        g.fillRect(x + padding + 4, y + padding + 8, size - padding * 2 - 8, size - padding * 2 - 8);

        // Head
        g.fillStyle(0xFFDBB4);
        g.fillCircle(x + size / 2, y + padding + 6, 6);

        // Eyes
        g.fillStyle(0x000000);
        g.fillCircle(x + size / 2 - 2, y + padding + 5, 1);
        g.fillCircle(x + size / 2 + 2, y + padding + 5, 1);
    }

    drawSelection() {
        const g = this.selectionGraphics;
        g.clear();

        // Calculate rectangle bounds (anchor at ground, meeple up and right)
        const minX = this.anchorPos.x;
        const maxX = this.meeplePos.x;
        const minY = this.meeplePos.y;
        const maxY = this.gridHeight - 1;

        const width = maxX - minX + 1;
        const height = maxY - minY + 1;

        // Check if placement is valid
        const isValid = this.isValidPlacement(minX, minY, width, height);

        // Draw selection rectangle
        const color = isValid ? this.colors.selection : this.colors.invalid;
        g.fillStyle(color, 0.3);
        g.fillRect(
            minX * this.cellSize,
            minY * this.cellSize,
            width * this.cellSize,
            height * this.cellSize
        );

        g.lineStyle(2, color, 0.8);
        g.strokeRect(
            minX * this.cellSize,
            minY * this.cellSize,
            width * this.cellSize,
            height * this.cellSize
        );

        // Show building type preview
        const buildingType = this.getBuildingType(width, height);
        this.showBuildingPreview(buildingType, minX, minY, width, height);
    }

    getBuildingType(width, height) {
        if (height > width * 2) {
            return 'tower';
        } else if (width > height * 2) {
            return 'wall';
        } else if (width >= 3 && height >= 3) {
            return 'castle';
        } else {
            return 'wall';
        }
    }

    showBuildingPreview(type, gridX, gridY, width, height) {
        // Preview text above selection
        const x = gridX * this.cellSize + (width * this.cellSize) / 2;
        const y = gridY * this.cellSize - 10;

        // Remove old preview text
        if (this.previewText) {
            this.previewText.destroy();
        }

        this.previewText = this.add.text(x, y, type.toUpperCase(), {
            fontSize: '12px',
            fill: '#ffffff',
            backgroundColor: '#00000080',
            padding: { x: 4, y: 2 }
        }).setOrigin(0.5, 1);
    }

    isValidPlacement(x, y, width, height) {
        // Check if building touches the ground
        if (y + height < this.gridHeight) {
            return false;
        }

        // Check if any existing building overlaps
        for (const building of this.buildings) {
            const bx = building.x;
            const by = building.y;
            const bw = building.width;
            const bh = building.height;

            // Check for overlap
            if (x < bx + bw && x + width > bx && y < by + bh && y + height > by) {
                return false;
            }
        }
        return true;
    }

    placeBuilding() {
        // Calculate rectangle bounds (anchor is always at ground, meeple can be up and right)
        const minX = this.anchorPos.x;
        const maxX = this.meeplePos.x;
        const minY = this.meeplePos.y;
        const maxY = this.gridHeight - 1;

        const width = maxX - minX + 1;
        const height = maxY - minY + 1;

        // Check if valid placement
        if (!this.isValidPlacement(minX, minY, width, height)) {
            // Visual feedback for invalid placement
            this.cameras.main.shake(100, 0.01);
            return;
        }

        // Determine building type
        const type = this.getBuildingType(width, height);

        // Create the building
        const building = {
            x: minX,
            y: minY,
            width: width,
            height: height,
            type: type
        };

        // Add building to array
        this.buildings.push(building);

        // Track for undo
        this.lastBuilding = building;
        this.canUndo = true;
        this.updateInstructions();

        // Redraw buildings
        this.drawBuildings();

        // Move to next available ground spot after this building
        this.moveToNextAvailableSpot(maxX + 1);
    }

    drawBuildings() {
        const g = this.buildingGraphics;
        g.clear();

        for (const building of this.buildings) {
            this.drawBuilding(g, building);
        }
    }

    drawBuilding(g, building) {
        const x = building.x * this.cellSize;
        const y = building.y * this.cellSize;
        const w = building.width * this.cellSize;
        const h = building.height * this.cellSize;

        switch (building.type) {
            case 'tower':
                this.drawTower(g, x, y, w, h);
                break;
            case 'wall':
                this.drawWall(g, x, y, w, h);
                break;
            case 'castle':
                this.drawCastle(g, x, y, w, h);
                break;
        }
    }

    drawTower(g, x, y, w, h) {
        // Main tower body
        g.fillStyle(this.colors.tower);
        g.fillRect(x + 2, y + h * 0.2, w - 4, h * 0.8 - 2);

        // Pointed roof
        g.fillStyle(this.colors.roof);
        g.beginPath();
        g.moveTo(x + w / 2, y);
        g.lineTo(x + w - 2, y + h * 0.25);
        g.lineTo(x + 2, y + h * 0.25);
        g.closePath();
        g.fillPath();

        // Window
        g.fillStyle(0x4A90D9);
        const windowW = Math.min(8, w * 0.3);
        const windowH = Math.min(12, h * 0.15);
        g.fillRect(x + w / 2 - windowW / 2, y + h * 0.4, windowW, windowH);

        // Door
        g.fillStyle(this.colors.roof);
        const doorW = Math.min(10, w * 0.4);
        const doorH = Math.min(16, h * 0.2);
        g.fillRect(x + w / 2 - doorW / 2, y + h - doorH - 2, doorW, doorH);

        // Outline
        g.lineStyle(2, 0x404040);
        g.strokeRect(x + 2, y + h * 0.2, w - 4, h * 0.8 - 2);
    }

    drawWall(g, x, y, w, h) {
        // Main wall body
        g.fillStyle(this.colors.wall);
        g.fillRect(x + 2, y + 2, w - 4, h - 4);

        // Battlements (crenellations)
        const merlonWidth = Math.max(6, w / 10);
        const merlonHeight = Math.min(8, h * 0.3);
        g.fillStyle(this.colors.wall);

        for (let i = 0; i < w; i += merlonWidth * 2) {
            if (i + merlonWidth <= w) {
                g.fillRect(x + i, y - merlonHeight + 4, merlonWidth, merlonHeight);
            }
        }

        // Stone pattern - draw horizontal lines only (cleaner look, no overflow)
        g.lineStyle(1, 0x505050, 0.5);
        const stoneHeight = Math.max(8, h / 3);
        for (let row = 1; row < h / stoneHeight; row++) {
            g.beginPath();
            g.moveTo(x + 4, y + row * stoneHeight);
            g.lineTo(x + w - 4, y + row * stoneHeight);
            g.strokePath();
        }

        // Vertical stone lines (staggered brick pattern)
        const stoneWidth = Math.max(16, w / 6);
        for (let row = 0; row < Math.ceil(h / stoneHeight); row++) {
            const offsetX = (row % 2 === 0) ? 0 : stoneWidth / 2;
            for (let col = 1; col * stoneWidth + offsetX < w - 4; col++) {
                const lineX = x + 4 + col * stoneWidth + offsetX;
                if (lineX < x + w - 4) {
                    const rowTop = y + 2 + row * stoneHeight;
                    const rowBottom = Math.min(rowTop + stoneHeight, y + h - 2);
                    g.beginPath();
                    g.moveTo(lineX, rowTop);
                    g.lineTo(lineX, rowBottom);
                    g.strokePath();
                }
            }
        }

        // Outline
        g.lineStyle(2, 0x404040);
        g.strokeRect(x + 2, y + 2, w - 4, h - 4);
    }

    drawCastle(g, x, y, w, h) {
        // Main castle body
        g.fillStyle(this.colors.castle);
        g.fillRect(x + 2, y + h * 0.15, w - 4, h * 0.85 - 2);

        // Corner towers
        const towerWidth = Math.min(w * 0.2, 16);
        const towerHeight = h * 0.2;

        g.fillStyle(this.colors.tower);
        // Left tower
        g.fillRect(x, y, towerWidth, h * 0.3);
        // Right tower
        g.fillRect(x + w - towerWidth, y, towerWidth, h * 0.3);

        // Tower roofs
        g.fillStyle(this.colors.roof);
        // Left roof
        g.beginPath();
        g.moveTo(x + towerWidth / 2, y - 6);
        g.lineTo(x + towerWidth + 2, y + 2);
        g.lineTo(x - 2, y + 2);
        g.closePath();
        g.fillPath();
        // Right roof
        g.beginPath();
        g.moveTo(x + w - towerWidth / 2, y - 6);
        g.lineTo(x + w + 2, y + 2);
        g.lineTo(x + w - towerWidth - 2, y + 2);
        g.closePath();
        g.fillPath();

        // Battlements on main building
        const merlonWidth = Math.max(6, w / 12);
        const merlonHeight = 6;
        g.fillStyle(this.colors.castle);
        for (let i = towerWidth; i < w - towerWidth; i += merlonWidth * 2) {
            g.fillRect(x + i, y + h * 0.15 - merlonHeight, merlonWidth, merlonHeight);
        }

        // Windows
        g.fillStyle(0x4A90D9);
        const windowSize = Math.min(8, w * 0.1);
        g.fillRect(x + w * 0.3, y + h * 0.35, windowSize, windowSize);
        g.fillRect(x + w * 0.6, y + h * 0.35, windowSize, windowSize);

        // Main gate
        g.fillStyle(this.colors.roof);
        const gateW = Math.min(20, w * 0.3);
        const gateH = Math.min(24, h * 0.35);
        g.fillRect(x + w / 2 - gateW / 2, y + h - gateH - 2, gateW, gateH);

        // Gate arch
        g.fillStyle(0x303030);
        g.fillCircle(x + w / 2, y + h - gateH - 2, gateW / 2 - 2);

        // Outline
        g.lineStyle(2, 0x404040);
        g.strokeRect(x + 2, y + h * 0.15, w - 4, h * 0.85 - 2);
    }
}

// Phaser game configuration
const config = {
    type: Phaser.AUTO,
    width: 1280,  // 40 cells * 32 pixels
    height: 640,  // 20 cells * 32 pixels
    parent: 'game-container',
    backgroundColor: '#87CEEB',
    scene: GameScene,
    pixelArt: true,
    roundPixels: true
};

// Create the game
const game = new Phaser.Game(config);
