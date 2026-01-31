# Sokoban Puzzle Game

A Sokoban-style box-pushing puzzle game built with Vite + TypeScript + HTML5 Canvas.

## Quick Start

```
npm install
npm run dev      # Start dev server
npm run build    # Production build
```

## Architecture

- `src/types.ts` - Shared enums/interfaces (Tile, Direction, Position, GameState)
- `src/levels.ts` - Level definitions as string arrays
- `src/level.ts` - Level class: grid parsing, move/push logic, undo stack, win detection
- `src/renderer.ts` - Canvas rendering: tiles, entities, UI overlay
- `src/input.ts` - Keyboard input with action queue (arrows/WASD, R=restart, U=undo)
- `src/game.ts` - Game loop, state management, level transitions
- `src/main.ts` - Entry point

## Level Format

Levels are string arrays in `src/levels.ts`:
- `#` wall, `.` floor, ` ` wall (outside), `o` box, `x` target, `@` player
- `*` box on target, `+` player on target

## Controls

- Arrow keys / WASD - move player
- R - restart level
- U - undo last move
