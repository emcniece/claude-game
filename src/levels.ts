import type { LevelData } from "./types";

// Legend:
// # = wall
// . = floor (space also = floor)
// o = box
// x = target
// @ = player
// * = box on target
// + = player on target

export const LEVELS: LevelData[] = [
  // Level 1: Tutorial - one box, one target
  {
    grid: [
      "######",
      "#....#",
      "#.@o.#",
      "#..x.#",
      "#....#",
      "######",
    ],
  },
  // Level 2: Two boxes, simple corridor
  {
    grid: [
      "#######",
      "#..#..#",
      "#.oo..#",
      "#.x#x.#",
      "#..@..#",
      "#.....#",
      "#######",
    ],
  },
  // Level 3: L-shaped room
  {
    grid: [
      "  #####",
      "###...#",
      "#.@o..#",
      "#..ox.#",
      "#.x####",
      "#..#   ",
      "####   ",
    ],
  },
  // Level 4: Tighter puzzle with 3 boxes
  {
    grid: [
      "  ######",
      "  #....#",
      "###.oo.#",
      "#..o.#.#",
      "#.x.x..#",
      "#..x.@.#",
      "########",
    ],
  },
  // Level 5: Harder layout
  {
    grid: [
      "  #####  ",
      "###...#  ",
      "#.xo..###",
      "#.#o@...#",
      "#.x.o.#.#",
      "###.x...#",
      "  #.....#",
      "  #######",
    ],
  },
];
