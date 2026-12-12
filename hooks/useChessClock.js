import { useCallback, useEffect, useState } from "react";
import * as engine from "../lib/clockEngine";

// Fresh, immutable copy of the clock for rendering.
function snapshot(c) {
  const now = Date.now();
  return {
    times: [engine.timeLeft(c, 0, now), engine.timeLeft(c, 1, now)],
    moves: [...c.moves],
    stageIdx: [...c.stageIdx],
    movesToGo: [engine.movesToGo(c, 0), engine.movesToGo(c, 1)],
    delayLeft: engine.delayLeft(c, now),
    active: c.active,
    status: c.status,
    flagged: c.flagged,
  };
}

// React wrapper around lib/clockEngine. The engine object (created once) is
// the source of truth; after every change we publish a new snapshot to render.
export function useChessClock(control) {
  const [clock] = useState(() => engine.createClock(control));
  const [view, setView] = useState(() => snapshot(clock));
  const publish = useCallback(() => setView(snapshot(clock)), [clock]);

  // While running, redraw ~20 times a second and watch for the flag.
  useEffect(() => {
    if (view.status !== "running") return;
    const id = setInterval(() => {
      engine.check(clock, Date.now());
      publish();
    }, 50);
    return () => clearInterval(id);
  }, [clock, view.status, publish]);

  const tap = useCallback(
    (player) => {
      const result = engine.tapSide(clock, player, Date.now());
      if (result !== "ignored") publish();
      return result;
    },
    [clock, publish]
  );

  const pause = useCallback(() => {
    engine.pause(clock, Date.now());
    publish();
  }, [clock, publish]);

  const resume = useCallback(() => {
    engine.resume(clock, Date.now());
    publish();
  }, [clock, publish]);

  const reset = useCallback(() => {
    engine.resetClock(clock, control);
    publish();
  }, [clock, control, publish]);

  return { ...view, tap, pause, resume, reset };
}
