"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useGame } from "@/features/game/GameProvider";

export function FinalResultsScreen() {
  const { state, dispatch } = useGame();
  const sortedPlayers = [...state.players].sort((first, second) => second.score - first.score);

  return (
    <div className="grid gap-5">
      <Card className="grid gap-6 text-center">
        <div>
          <p className="eyebrow">Final results</p>
          <h1 className="font-display mt-2 text-5xl text-white">Game Over</h1>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-red-950/80 bg-black/50 p-5">
            <p className="font-display text-5xl text-white">{state.scores.regularWins}</p>
            <p className="mt-1 text-sm font-bold uppercase tracking-[0.18em] text-zinc-400">Regular wins</p>
          </div>
          <div className="rounded-3xl border border-red-950/80 bg-black/50 p-5">
            <p className="font-display text-5xl text-[var(--accent-soft)]">{state.scores.spyWins}</p>
            <p className="mt-1 text-sm font-bold uppercase tracking-[0.18em] text-zinc-400">Spy wins</p>
          </div>
        </div>
      </Card>

      <Card className="grid gap-3">
        <h2 className="font-display text-3xl text-white">Leaderboard</h2>
        {sortedPlayers.map((player, index) => (
          <div
            key={player.id}
            className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-2xl border border-red-950/70 bg-black/40 px-4 py-3"
          >
            <span className="grid size-9 place-items-center rounded-full bg-[var(--accent)] font-display text-sm text-white">
              {index + 1}
            </span>
            <div>
              <p className="font-display text-xl tracking-wide text-white">{player.name}</p>
              <p className="text-xs uppercase tracking-[0.16em] text-zinc-400">
                Spy {player.timesSpy} time{player.timesSpy === 1 ? "" : "s"}
              </p>
            </div>
            <p className="font-display text-3xl text-white">{player.score}</p>
          </div>
        ))}
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <Button onClick={() => dispatch({ type: "PLAY_AGAIN" })}>Play Again</Button>
        <Button variant="secondary" onClick={() => dispatch({ type: "RESET_GAME" })}>
          New Game
        </Button>
        <Button variant="ghost" onClick={() => dispatch({ type: "RESET_GAME" })}>
          Return Home
        </Button>
      </div>
    </div>
  );
}
