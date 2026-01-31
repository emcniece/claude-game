export enum Tile {
  Wall,
  Floor,
  Target,
}

export enum Direction {
  Up,
  Down,
  Left,
  Right,
}

export interface Position {
  x: number;
  y: number;
}

export interface MoveRecord {
  playerFrom: Position;
  /** If a box was pushed, its position before the push */
  boxFrom: Position | null;
}

export interface LevelData {
  grid: string[];
}

export interface GameState {
  levelIndex: number;
  moveCount: number;
  complete: boolean;
}
