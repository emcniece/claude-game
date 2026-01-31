import { Tile, Direction, type Position, type MoveRecord, type LevelData } from "./types";

export class Level {
  readonly width: number;
  readonly height: number;
  readonly grid: Tile[][];
  readonly targets: Position[];

  player: Position;
  boxes: Position[];
  moveCount = 0;
  private history: MoveRecord[] = [];

  constructor(data: LevelData) {
    const rows = data.grid;
    this.height = rows.length;
    this.width = Math.max(...rows.map((r) => r.length));

    this.grid = [];
    this.targets = [];
    this.boxes = [];
    this.player = { x: 0, y: 0 };

    for (let y = 0; y < this.height; y++) {
      const row: Tile[] = [];
      const line = rows[y] ?? "";
      for (let x = 0; x < this.width; x++) {
        const ch = line[x] ?? " ";
        switch (ch) {
          case "#":
            row.push(Tile.Wall);
            break;
          case "x":
          case "+":
            row.push(Tile.Target);
            this.targets.push({ x, y });
            if (ch === "+") this.player = { x, y };
            break;
          case "@":
            row.push(Tile.Floor);
            this.player = { x, y };
            break;
          case "o":
            row.push(Tile.Floor);
            this.boxes.push({ x, y });
            break;
          case "*":
            row.push(Tile.Target);
            this.targets.push({ x, y });
            this.boxes.push({ x, y });
            break;
          default:
            // '.' and ' ' are floor
            row.push(ch === " " ? Tile.Wall : Tile.Floor);
            break;
        }
      }
      this.grid.push(row);
    }
  }

  private delta(dir: Direction): Position {
    switch (dir) {
      case Direction.Up:    return { x: 0, y: -1 };
      case Direction.Down:  return { x: 0, y: 1 };
      case Direction.Left:  return { x: -1, y: 0 };
      case Direction.Right: return { x: 1, y: 0 };
    }
  }

  private tileAt(x: number, y: number): Tile {
    if (y < 0 || y >= this.height || x < 0 || x >= this.width) return Tile.Wall;
    return this.grid[y]![x]!;
  }

  private boxAt(x: number, y: number): number {
    return this.boxes.findIndex((b) => b.x === x && b.y === y);
  }

  move(dir: Direction): boolean {
    const d = this.delta(dir);
    const nx = this.player.x + d.x;
    const ny = this.player.y + d.y;

    if (this.tileAt(nx, ny) === Tile.Wall) return false;

    const boxIdx = this.boxAt(nx, ny);
    let boxFrom: Position | null = null;

    if (boxIdx >= 0) {
      // There's a box in the way - try to push it
      const bx = nx + d.x;
      const by = ny + d.y;

      if (this.tileAt(bx, by) === Tile.Wall) return false;
      if (this.boxAt(bx, by) >= 0) return false;

      boxFrom = { ...this.boxes[boxIdx]! };
      this.boxes[boxIdx] = { x: bx, y: by };
    }

    this.history.push({ playerFrom: { ...this.player }, boxFrom });
    this.player = { x: nx, y: ny };
    this.moveCount++;
    return true;
  }

  undo(): boolean {
    const record = this.history.pop();
    if (!record) return false;

    if (record.boxFrom) {
      // Find the box that was pushed (it's at the pushed-to position)
      const dx = this.player.x - record.playerFrom.x;
      const dy = this.player.y - record.playerFrom.y;
      const pushedX = this.player.x + dx;
      const pushedY = this.player.y + dy;
      const boxIdx = this.boxAt(pushedX, pushedY);
      if (boxIdx >= 0) {
        this.boxes[boxIdx] = record.boxFrom;
      }
    }

    this.player = record.playerFrom;
    this.moveCount--;
    return true;
  }

  isComplete(): boolean {
    return this.targets.every((t) =>
      this.boxes.some((b) => b.x === t.x && b.y === t.y)
    );
  }
}
