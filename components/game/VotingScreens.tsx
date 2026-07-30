"use client";

import { Button } from "@/components/ui/Button";
import { PromptCard } from "@/components/ui/PromptCard";
import { useGame } from "@/features/game/GameProvider";
import { getCurrentVotingPlayer, getPlayerById } from "@/features/game/selectors";

export function VotingScreen() {
  const { state, dispatch } = useGame();
  const voter = getCurrentVotingPlayer(state);

  if (!voter) {
    return null;
  }

  return (
    <PromptCard eyebrow="Private vote">
      <div>
        <h1 className="font-display text-4xl text-white">Pass to {voter.name}</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-300">
          Tap the player you think is the spy. Your choice stays hidden until everyone has voted.
        </p>
      </div>

      <div className="grid gap-3 text-left">
        {state.players
          .filter((player) => player.active)
          .map((player) => {
            const isSelf = player.id === voter.id;
            const disabled = !state.settings.allowSelfVote && isSelf;

            return (
              <button
                key={player.id}
                type="button"
                disabled={disabled}
                onClick={() => dispatch({ type: "SUBMIT_VOTE", targetId: player.id })}
                className="flex min-h-14 w-full items-center justify-between rounded-2xl border border-red-900/60 bg-black/60 px-4 text-left transition hover:border-red-500 hover:bg-red-950/40 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span className="font-display text-xl tracking-wide text-white">{player.name}</span>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-red-400">
                  {disabled ? "You" : "Vote"}
                </span>
              </button>
            );
          })}
      </div>
    </PromptCard>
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
    <PromptCard eyebrow="Vote complete">
      <h1 className="font-display text-4xl text-white">
        {voteResult.tied ? "The vote is tied" : `${accusedNames} is accused`}
      </h1>
      <p className="text-sm leading-6 text-zinc-300">
        {voteResult.tied
          ? state.settings.tieRule === "spy_wins"
            ? "Your selected rule says ties favor the spy."
            : "Your selected rule requires another private vote."
          : "Confirm to resolve the round and reveal the truth."}
      </p>
      <Button className="min-h-14 text-lg" onClick={() => dispatch({ type: "CONFIRM_ACCUSATION_RESULT" })}>
        Confirm Result
      </Button>
    </PromptCard>
  );
}
