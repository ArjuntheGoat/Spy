"use client";

import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useGame } from "@/features/game/GameProvider";
import { TIMER_TICK_PHASES, TIMED_PHASES } from "@/features/game/state-machine";
import { formatTime } from "@/lib/utils/time";

export function RoundTimerBar() {
  const { state, dispatch } = useGame();
  const round = state.currentRound;

  if (!round || !TIMED_PHASES.includes(state.phase)) {
    return null;
  }

  const canToggle = TIMER_TICK_PHASES.includes(state.phase);
  const isDiscussion = state.phase === "discussion";
  const urgent = round.timer.remainingSeconds <= 30;
  const progress = Math.max(
    0,
    Math.min(100, (round.timer.remainingSeconds / Math.max(1, round.timer.durationSeconds)) * 100),
  );

  if (isDiscussion) {
    return (
      <div className="phase-screen mx-auto grid w-full max-w-md gap-5">
        <div className="surface rounded-[2rem] px-6 py-12 text-center sm:px-8 sm:py-14">
          <p className="eyebrow">Round {round.roundNumber}</p>
          <p className="mt-4 text-sm font-bold uppercase tracking-[0.28em] text-zinc-400">Time left</p>
          <p
            className={`font-display mt-3 text-7xl tabular-nums sm:text-8xl ${
              urgent ? "text-red-500" : "text-white"
            }`}
            aria-live="polite"
          >
            {formatTime(round.timer.remainingSeconds)}
          </p>
          <div className="mx-auto mt-6 h-2 w-full max-w-xs overflow-hidden rounded-full bg-red-950">
            <div
              className={`h-full rounded-full transition-[width] duration-1000 ${urgent ? "bg-red-500" : "bg-[var(--accent)]"}`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mx-auto mt-5 max-w-sm text-sm leading-6 text-zinc-400">
            Discuss in person. If time runs out before the spy is voted out, the spy wins.
          </p>
          <div className="mt-8 grid gap-3">
            <Button
              variant="secondary"
              onClick={() => dispatch({ type: "TOGGLE_TIMER" })}
              aria-label={round.timer.running ? "Pause timer" : "Resume timer"}
            >
              {round.timer.running ? (
                <Pause aria-hidden className="mr-2 inline size-4" />
              ) : (
                <Play aria-hidden className="mr-2 inline size-4" />
              )}
              {round.timer.running ? "Pause" : "Resume"}
            </Button>
            <Button className="min-h-10 text-base" onClick={() => dispatch({ type: "END_DISCUSSION" })}>
              Start Voting
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="surface mb-5 rounded-3xl px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Time left</p>
          <p
            className={`font-display mt-1 text-4xl tabular-nums ${urgent ? "text-red-500" : "text-white"}`}
            aria-live="polite"
          >
            {formatTime(round.timer.remainingSeconds)}
          </p>
        </div>
        {canToggle ? (
          <Button
            variant="secondary"
            className="shrink-0"
            onClick={() => dispatch({ type: "TOGGLE_TIMER" })}
            aria-label={round.timer.running ? "Pause timer" : "Resume timer"}
          >
            {round.timer.running ? (
              <Pause aria-hidden className="mr-2 inline size-4" />
            ) : (
              <Play aria-hidden className="mr-2 inline size-4" />
            )}
            {round.timer.running ? "Pause" : "Resume"}
          </Button>
        ) : (
          <p className="text-sm font-semibold text-zinc-400">
            {round.timer.remainingSeconds === 0 ? "Time is up" : "Timer paused"}
          </p>
        )}
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-red-950">
        <div
          className={`h-full rounded-full transition-[width] duration-1000 ${urgent ? "bg-red-500" : "bg-[var(--accent)]"}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
