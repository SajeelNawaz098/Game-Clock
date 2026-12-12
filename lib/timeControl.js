// A time control = one list of stages per player.
// stage: { ms, mode, incMs, moves }
//   ms     time given when the stage starts
//   mode   "none" | "fischer" | "bronstein" | "delay"
//   incMs  increment / delay per move
//   moves  moves in this stage before the next one starts (null on the last)

export const MODES = [
  { id: "none", label: "None" },
  { id: "fischer", label: "Fischer" },
  { id: "bronstein", label: "Bronstein" },
  { id: "delay", label: "Delay" },
];

export const MODE_HINT = {
  none: "No extra time. When the clock hits zero, the game is over.",
  fischer: "The full increment is added after every move.",
  bronstein: "After each move you get back the time you used, up to the increment.",
  delay: "Your clock waits this long each move before it starts running.",
};

export const makeStage = (ms, mode = "fischer", incMs = 0, moves = null) => ({ ms, mode, incMs, moves });

export function simpleControl(base, inc, name) {
  const stages = [makeStage(base * 60000, inc ? "fischer" : "none", inc * 1000)];
  return { id: `preset-${base}-${inc}`, name, sameForBoth: true, players: [stages, stages] };
}

export const isPreset = (c) => c.id.startsWith("preset-");

// 1h 30m · 5m · 45s · 1m 30s
export function fmtDur(ms) {
  const t = Math.round(ms / 1000);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  return [h && `${h}h`, m && `${m}m`, s && `${s}s`].filter(Boolean).join(" ") || "0s";
}

export function incLabel(stage) {
  if (stage.mode === "none" || !stage.incMs) return "";
  const v = `${Math.round(stage.incMs / 1000)}s`;
  if (stage.mode === "delay") return `${v} delay`;
  if (stage.mode === "bronstein") return `${v} Bronstein`;
  return `+${v}`;
}

export function stagesSummary(stages) {
  return stages
    .map((s, i) => {
      const inc = incLabel(s);
      const moves = s.moves && i < stages.length - 1 ? ` / ${s.moves} moves` : "";
      return `${fmtDur(s.ms)}${inc ? ` ${inc}` : ""}${moves}`;
    })
    .join(" → ");
}

export function controlSummary(c) {
  if (c.sameForBoth) return stagesSummary(c.players[0]);
  return `White ${stagesSummary(c.players[0])} · Black ${stagesSummary(c.players[1])}`;
}

// Short text for the toolbar button.
export function shortLabel(c) {
  if (isPreset(c)) {
    const s = c.players[0][0];
    return `${s.ms / 60000} | ${s.incMs / 1000}`;
  }
  return c.name || fmtDur(c.players[0][0].ms);
}

// Changes whenever the control's content changes (used to reset the clock).
export const controlKey = (c) => `${c.id}:${JSON.stringify(c.players)}`;
