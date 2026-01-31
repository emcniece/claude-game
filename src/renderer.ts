import { Tile } from "./types";
import type { Level } from "./level";
import type { GameState } from "./types";

const TILE_SIZE = 48;
const UI_HEIGHT = 48;

const COLORS = {
  wall:       "#3b3b5c",
  floor:      "#e8e0d4",
  target:     "#f7c948",
  box:        "#c0392b",
  boxOnTarget:"#27ae60",
  player:     "#2980b9",
  bg:         "#1a1a2e",
  text:       "#e8e0d4",
};

export class Renderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
  }

  resize(level: Level): void {
    this.canvas.width = level.width * TILE_SIZE;
    this.canvas.height = level.height * TILE_SIZE + UI_HEIGHT;
  }

  draw(level: Level, state: GameState): void {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Clear
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, w, h);

    // Draw grid
    for (let y = 0; y < level.height; y++) {
      for (let x = 0; x < level.width; x++) {
        const tile = level.grid[y]![x]!;
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;

        switch (tile) {
          case Tile.Wall:
            ctx.fillStyle = COLORS.wall;
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            // Wall edge highlight
            ctx.fillStyle = "#4a4a6a";
            ctx.fillRect(px, py, TILE_SIZE, 2);
            ctx.fillRect(px, py, 2, TILE_SIZE);
            break;
          case Tile.Floor:
            ctx.fillStyle = COLORS.floor;
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            // Subtle grid lines
            ctx.strokeStyle = "#d5cdc0";
            ctx.strokeRect(px + 0.5, py + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
            break;
          case Tile.Target:
            ctx.fillStyle = COLORS.floor;
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            // Target diamond
            ctx.fillStyle = COLORS.target;
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE / 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#d4a017";
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.lineWidth = 1;
            break;
        }
      }
    }

    // Draw boxes
    for (const box of level.boxes) {
      const px = box.x * TILE_SIZE;
      const py = box.y * TILE_SIZE;
      const onTarget = level.targets.some((t) => t.x === box.x && t.y === box.y);

      ctx.fillStyle = onTarget ? COLORS.boxOnTarget : COLORS.box;
      const inset = 4;
      ctx.fillRect(px + inset, py + inset, TILE_SIZE - inset * 2, TILE_SIZE - inset * 2);

      // Box highlight
      ctx.fillStyle = onTarget ? "#2ecc71" : "#e74c3c";
      ctx.fillRect(px + inset, py + inset, TILE_SIZE - inset * 2, 3);
      ctx.fillRect(px + inset, py + inset, 3, TILE_SIZE - inset * 2);

      // Cross mark on box
      ctx.strokeStyle = onTarget ? "#1a8c4e" : "#922b21";
      ctx.lineWidth = 2;
      const cx = px + TILE_SIZE / 2;
      const cy = py + TILE_SIZE / 2;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 8);
      ctx.lineTo(cx + 8, cy + 8);
      ctx.moveTo(cx + 8, cy - 8);
      ctx.lineTo(cx - 8, cy + 8);
      ctx.stroke();
      ctx.lineWidth = 1;
    }

    // Draw player
    {
      const px = level.player.x * TILE_SIZE;
      const py = level.player.y * TILE_SIZE;
      const cx = px + TILE_SIZE / 2;
      const cy = py + TILE_SIZE / 2;

      ctx.fillStyle = COLORS.player;
      ctx.beginPath();
      ctx.arc(cx, cy, TILE_SIZE / 2 - 6, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx - 5, cy - 3, 3, 0, Math.PI * 2);
      ctx.arc(cx + 5, cy - 3, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1a1a2e";
      ctx.beginPath();
      ctx.arc(cx - 5, cy - 3, 1.5, 0, Math.PI * 2);
      ctx.arc(cx + 5, cy - 3, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw UI
    const uiY = level.height * TILE_SIZE;
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, uiY, w, UI_HEIGHT);

    ctx.fillStyle = COLORS.text;
    ctx.font = "14px monospace";
    ctx.textBaseline = "middle";
    const textY = uiY + UI_HEIGHT / 2;
    ctx.fillText(`Level ${state.levelIndex + 1}`, 8, textY);
    ctx.fillText(`Moves: ${level.moveCount}`, 120, textY);

    const hint = "R:restart  U:undo";
    const hintWidth = ctx.measureText(hint).width;
    ctx.fillStyle = "#888";
    ctx.fillText(hint, w - hintWidth - 8, textY);

    // Level complete overlay
    if (state.complete) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.fillRect(0, 0, w, level.height * TILE_SIZE);

      ctx.fillStyle = "#27ae60";
      ctx.font = "bold 24px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Level Complete!", w / 2, (level.height * TILE_SIZE) / 2 - 14);

      ctx.fillStyle = COLORS.text;
      ctx.font = "14px monospace";
      ctx.fillText("Press any key to continue", w / 2, (level.height * TILE_SIZE) / 2 + 14);
      ctx.textAlign = "start";
    }
  }

  drawAllComplete(totalLevels: number): void {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#f7c948";
    ctx.font = "bold 24px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("All Levels Complete!", w / 2, h / 2 - 14);

    ctx.fillStyle = COLORS.text;
    ctx.font = "14px monospace";
    ctx.fillText(`You solved all ${totalLevels} puzzles!`, w / 2, h / 2 + 14);
    ctx.textAlign = "start";
  }
}
