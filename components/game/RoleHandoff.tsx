"use client";

import { Hand } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useGame } from "@/features/game/GameProvider";
import { getCurrentRevealPlayer } from "@/features/game/selectors";

export function RoleHandoff() {
  const { state, dispatch } = useGame();
  const player = getCurrentRevealPlayer(state);

  if (!player) {
    return null;
  }

  return (
    <Card className="grid gap-6 text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-3xl bg-teal-300 text-slate-950">
        <Hand aria-hidden className="size-8" />
      </div>
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-200">
          Round {state.currentRound?.roundNumber}
        </p>
        <h1 className="mt-3 text-4xl font-black text-white">Pass the device to {player.name}</h1>
        <p className="mt-3 text-slate-300">Nobody else should look at the screen during the next step.</p>
      </div>
      <Button onClick={() => dispatch({ type: "CONFIRM_ROLE_HANDOFF" })}>I am {player.name}</Button>
    </Card>
  );
}
