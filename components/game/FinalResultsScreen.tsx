"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useGame } from "@/features/game/GameProvider";

export function FinalResultsScreen() {
  const { state, dispatch } = useGame();
  const sortedPlayers = [...state.players].sort((first, second) => second.score - first.score);

  return (
    <div className="grid gap-5">
      <Card className="grid gap-5 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-200">Final results</p>
        <h1 className="text-4xl font-black text-white">Game Over</h1>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl bg-white/5 p-4">
            <p className="text-4xl font-black text-white">{state.scores.regularWins}</p>
            <p className="text-sm font-bold text-slate-300">Regular wins</p>
          </div>
          <div className="rounded-3xl bg-white/5 p-4">
            <p className="text-4xl font-black text-white">{state.scores.spyWins}</p>
            <p className="text-sm font-bold text-slate-300">Spy wins</p>
          </div>
        </div>
      </Card>

      <Card className="grid gap-3">
        <h2 className="text-xl font-black text-white">Player Scores</h2>
        {sortedPlayers.map((player, index) => (
          <div key={player.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-2xl bg-white/5 px-4 py-3">
            <span className="grid size-8 place-items-center rounded-full bg-teal-300 font-black text-slate-950">
              {index + 1}
            </span>
            <div>
              <p className="font-black text-white">{player.name}</p>
              <p className="text-xs text-slate-400">Spy {player.timesSpy} time{player.timesSpy === 1 ? "" : "s"}</p>
            </div>
            <p className="text-2xl font-black text-white">{player.score}</p>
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
