import { Level } from "./level";
import { Renderer } from "./renderer";
import { Input } from "./input";
import { LEVELS } from "./levels";
import type { GameState } from "./types";

export class Game {
  private renderer: Renderer;
  private input: Input;
  private level: Level;
  private state: GameState;
  private allDone = false;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new Renderer(canvas);
    this.input = new Input();
    this.state = { levelIndex: 0, moveCount: 0, complete: false };
    this.level = new Level(LEVELS[0]!);
    this.renderer.resize(this.level);
  }

  start(): void {
    const loop = (): void => {
      this.update();
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  private update(): void {
    let action = this.input.poll();
    while (action) {
      if (this.allDone) {
        // No more levels
        action = this.input.poll();
        continue;
      }

      if (this.state.complete) {
        // Any key advances to next level
        this.nextLevel();
        action = this.input.poll();
        continue;
      }

      switch (action.type) {
        case "move":
          this.level.move(action.direction);
          this.state.moveCount = this.level.moveCount;
          if (this.level.isComplete()) {
            this.state.complete = true;
          }
          break;
        case "restart":
          this.restartLevel();
          break;
        case "undo":
          this.level.undo();
          this.state.moveCount = this.level.moveCount;
          break;
      }

      action = this.input.poll();
    }
  }

  private render(): void {
    if (this.allDone) {
      this.renderer.drawAllComplete(LEVELS.length);
    } else {
      this.renderer.draw(this.level, this.state);
    }
  }

  private nextLevel(): void {
    const next = this.state.levelIndex + 1;
    if (next >= LEVELS.length) {
      this.allDone = true;
      return;
    }
    this.state = { levelIndex: next, moveCount: 0, complete: false };
    this.level = new Level(LEVELS[next]!);
    this.renderer.resize(this.level);
  }

  private restartLevel(): void {
    this.level = new Level(LEVELS[this.state.levelIndex]!);
    this.state.moveCount = 0;
    this.state.complete = false;
    this.renderer.resize(this.level);
  }
}
