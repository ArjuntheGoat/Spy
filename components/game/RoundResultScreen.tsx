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

  return (
    <div className="grid gap-5">
      <Card className="grid gap-4 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-200">Round {summary.roundNumber} result</p>
        <h1 className="text-4xl font-black text-white">
          {summary.winner === "regulars" ? "Regular players win" : "Spy wins"}
        </h1>
        <div className="grid gap-3 rounded-3xl bg-white/5 p-4 text-left text-sm leading-6 text-slate-200">
          <p><strong className="text-white">Spy:</strong> {spyNames}</p>
          <p><strong className="text-white">Secret:</strong> {summary.secret.value}</p>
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
        <h2 className="text-xl font-black text-white">Votes</h2>
        <div className="grid gap-2">
          {summary.votes.map((vote) => (
            <div key={vote.voterId} className="flex justify-between rounded-2xl bg-white/5 px-4 py-3 text-sm">
              <span className="font-bold text-slate-100">{getPlayerById(state, vote.voterId).name}</span>
              <span className="text-slate-300">voted for {getPlayerById(state, vote.targetId).name}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 grid gap-2 border-t border-white/10 pt-3">
          {state.players.map((player) => (
            <div key={player.id} className="flex justify-between rounded-2xl bg-white/5 px-4 py-3 text-sm">
              <span className="font-bold text-slate-100">{player.name}</span>
              <span className="text-slate-300">{voteCounts.get(player.id) ?? 0} total votes</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
