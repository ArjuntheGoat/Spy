"use client";

import { Vote } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useGame } from "@/features/game/GameProvider";
import { getCurrentVotingPlayer, getPlayerById } from "@/features/game/selectors";

export function VoteHandoff() {
  const { state, dispatch } = useGame();
  const player = getCurrentVotingPlayer(state);

  if (!player) {
    return null;
  }

  return (
    <Card className="grid gap-6 text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-3xl bg-teal-300 text-slate-950">
        <Vote aria-hidden className="size-8" />
      </div>
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-200">Private vote</p>
        <h1 className="mt-3 text-4xl font-black text-white">Pass the device to {player.name}</h1>
        <p className="mt-3 text-slate-300">Vote privately. Current vote totals will stay hidden.</p>
      </div>
      <Button onClick={() => dispatch({ type: "CONFIRM_VOTE_HANDOFF" })}>I am {player.name}</Button>
    </Card>
  );
}

export function VotingScreen() {
  const { state, dispatch } = useGame();
  const voter = getCurrentVotingPlayer(state);

  if (!voter) {
    return null;
  }

  return (
    <Card className="grid gap-5">
      <div className="text-center">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-200">{voter.name}&apos;s vote</p>
        <h1 className="mt-3 text-3xl font-black text-white">Who is the spy?</h1>
        <p className="mt-2 text-sm text-slate-300">Your vote will be hidden immediately after submission.</p>
      </div>

      <div className="grid gap-3">
        {state.players
          .filter((player) => player.active)
          .map((player) => (
            <Button
              key={player.id}
              variant="secondary"
              disabled={!state.settings.allowSelfVote && player.id === voter.id}
              onClick={() => dispatch({ type: "SUBMIT_VOTE", targetId: player.id })}
            >
              {player.name}
              {!state.settings.allowSelfVote && player.id === voter.id ? " (you)" : ""}
            </Button>
          ))}
      </div>
    </Card>
  );
}

export function VoteResultScreen() {
  const { state, dispatch } = useGame();
  const round = state.currentRound;

  if (!round?.voteResult) {
    return null;
  }

  const { voteResult } = round;
  const accusedNames = voteResult.tied
    ? voteResult.topVotedPlayerIds.map((id) => getPlayerById(state, id).name).join(", ")
    : voteResult.accusedPlayerId
      ? getPlayerById(state, voteResult.accusedPlayerId).name
      : "Nobody";

  return (
    <Card className="grid gap-5 text-center">
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-200">Vote complete</p>
      <h1 className="text-3xl font-black text-white">{voteResult.tied ? "The vote is tied" : `${accusedNames} is accused`}</h1>
      <p className="text-sm leading-6 text-slate-300">
        {voteResult.tied
          ? state.settings.tieRule === "spy_wins"
            ? "Your selected rule says ties favor the spy."
            : "Your selected rule requires another private vote."
          : "The group has made its accusation. Confirm to resolve the round."}
      </p>
      <Button onClick={() => dispatch({ type: "CONFIRM_ACCUSATION_RESULT" })}>Confirm Result</Button>
    </Card>
  );
}
