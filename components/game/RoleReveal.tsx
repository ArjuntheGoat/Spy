"use client";

import { useRef, useState } from "react";
import { Eye, ShieldAlert, UserRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useGame } from "@/features/game/GameProvider";
import { getCurrentRevealPlayer, getRoleForPlayer } from "@/features/game/selectors";

export function RoleReveal() {
  const { state, dispatch } = useGame();
  const [revealed, setRevealed] = useState(false);
  const timeoutRef = useRef<number | null>(null);
  const player = getCurrentRevealPlayer(state);
  const round = state.currentRound;

  if (!player || !round) {
    return null;
  }

  const role = getRoleForPlayer(round.roles, player.id);

  function startHold() {
    timeoutRef.current = window.setTimeout(() => setRevealed(true), 650);
  }

  function cancelHold() {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }
  }

  return (
    <Card className="grid gap-6 text-center">
      {!revealed ? (
        <>
          <div className="mx-auto grid size-16 place-items-center rounded-3xl bg-amber-300 text-slate-950">
            <Eye aria-hidden className="size-8" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white">Make sure everyone looks away</h1>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              Press and hold to reveal your private role. Release before it appears if anyone nearby can see.
            </p>
          </div>
          <Button
            className="min-h-20 text-lg"
            onPointerDown={startHold}
            onPointerUp={cancelHold}
            onPointerLeave={cancelHold}
            onKeyDown={(event) => {
              if (event.key === " " || event.key === "Enter") setRevealed(true);
            }}
          >
            Press and Hold to Reveal
          </Button>
        </>
      ) : (
        <>
          <div
            className={`mx-auto grid size-16 place-items-center rounded-3xl ${
              role.role === "spy" ? "bg-rose-400" : "bg-teal-300"
            } text-slate-950`}
          >
            {role.role === "spy" ? <ShieldAlert aria-hidden className="size-8" /> : <UserRound aria-hidden className="size-8" />}
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-slate-400">{player.name}</p>
            {role.role === "spy" ? (
              <>
                <h1 className="mt-3 text-4xl font-black text-white">You are the spy</h1>
                <p className="mt-3 text-slate-300">You do not know the secret. Listen carefully and blend in.</p>
              </>
            ) : (
              <>
                <h1 className="mt-3 text-3xl font-black text-white">You are a regular player</h1>
                <p className="mt-4 text-sm font-bold uppercase tracking-[0.25em] text-teal-200">The secret is</p>
                <p className="mt-2 rounded-3xl bg-white p-5 text-4xl font-black text-slate-950">{round.secret.value}</p>
              </>
            )}
          </div>
          <Button variant="secondary" onClick={() => dispatch({ type: "HIDE_ROLE" })}>
            Hide Role
          </Button>
        </>
      )}
    </Card>
  );
}
