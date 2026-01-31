import { Direction } from "./types";

export type InputAction =
  | { type: "move"; direction: Direction }
  | { type: "restart" }
  | { type: "undo" }
  | { type: "any" };

export class Input {
  private queue: InputAction[] = [];

  constructor() {
    window.addEventListener("keydown", (e) => {
      const action = this.mapKey(e.key);
      if (action) {
        e.preventDefault();
        this.queue.push(action);
      }
    });
  }

  poll(): InputAction | undefined {
    return this.queue.shift();
  }

  private mapKey(key: string): InputAction | null {
    switch (key) {
      case "ArrowUp":
      case "w":
      case "W":
        return { type: "move", direction: Direction.Up };
      case "ArrowDown":
      case "s":
      case "S":
        return { type: "move", direction: Direction.Down };
      case "ArrowLeft":
      case "a":
      case "A":
        return { type: "move", direction: Direction.Left };
      case "ArrowRight":
      case "d":
      case "D":
        return { type: "move", direction: Direction.Right };
      case "r":
      case "R":
        return { type: "restart" };
      case "u":
      case "U":
        return { type: "undo" };
      default:
        return { type: "any" };
    }
  }
}
