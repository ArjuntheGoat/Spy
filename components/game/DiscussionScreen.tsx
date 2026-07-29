"use client";

import { Pause, Play, SkipForward } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useGame } from "@/features/game/GameProvider";
import { getPlayerById } from "@/features/game/selectors";

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function DiscussionReadyScreen() {
  const { state, dispatch } = useGame();

  return (
    <Card className="grid gap-5 text-center">
      <h1 className="text-4xl font-black text-white">All roles are hidden</h1>
      <p className="text-slate-300">
        Put the device where everyone can see the timer. The secret and spy identity will not be shown during
        discussion.
      </p>
      <Button onClick={() => dispatch({ type: "START_DISCUSSION" })}>
        Start Round {state.currentRound?.roundNumber} Discussion
      </Button>
    </Card>
  );
}

export function DiscussionScreen() {
  const { state, dispatch } = useGame();
  const round = state.currentRound;

  useEffect(() => {
    if (!round?.discussion.running) {
      return;
    }

    const id = window.setInterval(() => dispatch({ type: "TICK_TIMER", seconds: 1 }), 1000);
    return () => window.clearInterval(id);
  }, [dispatch, round?.discussion.running]);

  if (!round) {
    return null;
  }

  const questioner = getPlayerById(state, round.questionOrder[round.questionIndex]);

  return (
    <div className="grid gap-5">
      <Card className="grid gap-5 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-200">Round {round.roundNumber}</p>
        <h1 className="text-6xl font-black tabular-nums text-white">{formatTime(round.discussion.remainingSeconds)}</h1>
        <p className="text-slate-300">Current questioner: <strong className="text-white">{questioner.name}</strong></p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Button variant="secondary" onClick={() => dispatch({ type: "TOGGLE_TIMER" })}>
            {round.discussion.running ? <Pause aria-hidden className="mr-2 inline size-5" /> : <Play aria-hidden className="mr-2 inline size-5" />}
            {round.discussion.running ? "Pause Timer" : "Resume Timer"}
          </Button>
          <Button variant="secondary" onClick={() => dispatch({ type: "NEXT_QUESTIONER" })}>
            <SkipForward aria-hidden className="mr-2 inline size-5" />
            Next Player
          </Button>
          <Button onClick={() => dispatch({ type: "END_DISCUSSION" })}>End Discussion</Button>
        </div>
      </Card>

      <Card className="grid gap-4">
        <h2 className="text-xl font-black text-white">Players</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {state.players.map((player) => (
            <div key={player.id} className="rounded-2xl bg-white/5 px-4 py-3 font-bold text-slate-100">
              {player.name}
            </div>
          ))}
        </div>
        <p className="text-sm leading-6 text-slate-300">
          Ask questions that prove you know the secret without saying it outright. The spy should listen, infer, and
          avoid standing out.
        </p>
      </Card>
    </div>
  );
}
