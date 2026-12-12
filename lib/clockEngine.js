// Pure chess-clock logic, no React. Every function takes `now` (ms) so it can
// be tested without waiting. Time is measured from timestamps, not by counting
// ticks, so the clock stays exact even if the phone lags.
//
// Player 0 = White (bottom), player 1 = Black (top).
// status: "idle" | "running" | "paused" | "flagged"
// The control comes from lib/timeControl.js (stages per player).

export function createClock(control) {
  const stages = control.players;
  return {
    stages,
    stageIdx: [0, 0],
    times: [stages[0][0].ms, stages[1][0].ms], // ms left (as of last turn change)
    moves: [0, 0],
    active: null, // whose clock is running
    status: "idle",
    flagged: null, // who ran out of time
    turnStart: 0, // ms left for the active player when their turn began
    used: 0, // ms used this turn before the last resume
    resumedAt: 0,
  };
}

export function resetClock(c, control) {
  Object.assign(c, createClock(control));
}

export const currentStage = (c, p) => c.stages[p][c.stageIdx[p]];

function usedNow(c, now) {
  return c.used + (c.status === "running" ? now - c.resumedAt : 0);
}

// Time actually taken off the clock. With "delay" the first incMs are free.
function charged(c, p, used) {
  const s = currentStage(c, p);
  return s.mode === "delay" ? Math.max(0, used - s.incMs) : used;
}

// ms left on a player's clock right now.
export function timeLeft(c, player, now) {
  // Only the running (or paused) player's clock is live; after a flag the
  // stored times are final (the flagged player's is 0).
  if (player !== c.active || c.status === "idle" || c.status === "flagged") return c.times[player];
  return Math.max(0, c.turnStart - charged(c, player, usedNow(c, now)));
}

// ms of delay still left this turn (0 if the stage has no delay).
export function delayLeft(c, now) {
  if (c.active === null || c.status === "idle" || c.status === "flagged") return 0;
  const s = currentStage(c, c.active);
  if (s.mode !== "delay") return 0;
  return Math.max(0, s.incMs - usedNow(c, now));
}

// Moves left before this player's next stage starts, or null.
export function movesToGo(c, p) {
  const idx = c.stageIdx[p];
  const list = c.stages[p];
  if (idx >= list.length - 1 || !list[idx].moves) return null;
  let done = c.moves[p];
  for (let i = 0; i < idx; i++) done -= list[i].moves || 0;
  return Math.max(0, list[idx].moves - done);
}

function startTurn(c, player, now) {
  c.active = player;
  c.turnStart = c.times[player];
  c.used = 0;
  c.resumedAt = now;
  c.status = "running";
}

function flag(c, player) {
  c.times[player] = 0;
  c.status = "flagged";
  c.flagged = player;
}

// A player tapped their half. Returns "started" | "switched" | "resumed" | "ignored".
export function tapSide(c, player, now) {
  if (c.status === "flagged") return "ignored";

  // Before the game: the side that taps hands the move to the other side.
  if (c.status === "idle") {
    startTurn(c, 1 - player, now);
    return "started";
  }

  // Tapping the clock while paused simply carries on.
  if (c.status === "paused") {
    resume(c, now);
    return "resumed";
  }

  // Only the player whose clock is running can end their turn.
  if (player !== c.active) return "ignored";

  let left = timeLeft(c, player, now);
  if (left <= 0) {
    flag(c, player);
    return "ignored";
  }

  const s = currentStage(c, player);
  if (s.mode === "fischer") left += s.incMs;
  if (s.mode === "bronstein") left += Math.min(s.incMs, usedNow(c, now));
  c.moves[player] += 1;

  // Reached the end of a stage: move on and add the next stage's time.
  if (movesToGo(c, player) === 0) {
    c.stageIdx[player] += 1;
    left += currentStage(c, player).ms;
  }

  c.times[player] = left;
  startTurn(c, 1 - player, now);
  return "switched";
}

export function pause(c, now) {
  if (c.status !== "running") return;
  c.used += now - c.resumedAt;
  c.status = "paused";
}

export function resume(c, now) {
  if (c.status !== "paused") return;
  c.resumedAt = now;
  c.status = "running";
}

// Call regularly while running. Returns true if someone just ran out of time.
export function check(c, now) {
  if (c.status !== "running") return false;
  if (timeLeft(c, c.active, now) > 0) return false;
  flag(c, c.active);
  return true;
}
