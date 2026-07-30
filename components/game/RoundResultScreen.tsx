"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useGame } from "@/features/game/GameProvider";
import { getPlayerById } from "@/features/game/selectors";
import { countVotes } from "@/features/game/rules/voting";

export function RoundResultScreen() {
  const { state, dispatch } = useGame();
  const summary = state.rounds.at(-1);

  if (!summary) {
    return null;
  }

  const spyNames = summary.spyPlayerIds.map((id) => getPlayerById(state, id).name).join(", ");
  const voteCounts = countVotes(summary.votes);
  const spyWon = summary.winner === "spies";

  return (
    <div className="grid gap-5">
      <Card className="grid gap-5 text-center">
        <p className="eyebrow">Round {summary.roundNumber} result</p>
        <h1 className={`font-display text-5xl ${spyWon ? "text-[var(--accent-soft)]" : "text-white"}`}>
          {spyWon ? "Spy wins" : "Regulars win"}
        </h1>
        <div className="grid gap-3 rounded-3xl border border-red-950/80 bg-black/45 p-4 text-left text-sm leading-6 text-zinc-200">
          {summary.endedByTimeout ? (
            <p>
              <strong className="text-white">Timeout:</strong> Time ran out before the spy was voted out.
            </p>
          ) : null}
          <p>
            <strong className="text-white">Spy:</strong> {spyNames}
          </p>
          <p>
            <strong className="text-white">Secret:</strong> {summary.secret.value}
          </p>
          <p>
            <strong className="text-white">Group identified spy:</strong>{" "}
            {summary.voteResult.groupIdentifiedSpy ? "Yes" : "No"}
          </p>
          {summary.spyGuess ? (
            <p>
              <strong className="text-white">Spy guess:</strong> {summary.spyGuess.guess} (
              {summary.spyGuess.correct ? "correct" : "incorrect"})
            </p>
          ) : null}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Button
            onClick={() => dispatch({ type: "NEXT_ROUND" })}
            disabled={state.rounds.length >= state.settings.roundsTotal}
          >
            Next Round
          </Button>
          <Button variant="secondary" onClick={() => dispatch({ type: "END_GAME" })}>
            End Game
          </Button>
        </div>
        {state.rounds.length >= state.settings.roundsTotal ? (
          <Button onClick={() => dispatch({ type: "END_GAME" })}>Show Final Results</Button>
        ) : null}
      </Card>

      <Card className="grid gap-3">
        <h2 className="font-display text-3xl text-white">Votes</h2>
        <div className="grid gap-2">
          {summary.votes.map((vote) => (
            <div
              key={vote.voterId}
              className="flex justify-between rounded-2xl border border-red-950/70 bg-black/40 px-4 py-3 text-sm"
            >
              <span className="font-bold text-red-50">{getPlayerById(state, vote.voterId).name}</span>
              <span className="text-zinc-300">→ {getPlayerById(state, vote.targetId).name}</span>
            </div>
          ))}
        </div>
        <div className="mt-1 grid gap-2 border-t border-red-950/80 pt-3">
          {state.players.map((player) => (
            <div
              key={player.id}
              className="flex justify-between rounded-2xl border border-red-950/70 bg-black/40 px-4 py-3 text-sm"
            >
              <span className="font-bold text-red-50">{player.name}</span>
              <span className="text-zinc-300">{voteCounts.get(player.id) ?? 0} votes</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
