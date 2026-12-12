import { simpleControl } from "../lib/timeControl";

// Ready-made time controls: minutes | seconds added each move.
export const PRESETS = [
  simpleControl(1, 0, "Bullet"),
  simpleControl(2, 1, "Bullet"),
  simpleControl(3, 0, "Blitz"),
  simpleControl(3, 2, "Blitz"),
  simpleControl(5, 0, "Blitz"),
  simpleControl(5, 3, "Blitz"),
  simpleControl(10, 0, "Rapid"),
  simpleControl(10, 5, "Rapid"),
  simpleControl(15, 10, "Rapid"),
  simpleControl(30, 0, "Classical"),
  simpleControl(30, 20, "Classical"),
  simpleControl(60, 30, "Classical"),
];
