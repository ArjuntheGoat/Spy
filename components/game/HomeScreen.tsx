"use client";

import { Play, RotateCcw, ShieldQuestion } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useGame } from "@/features/game/GameProvider";
import { hasUnfinishedGame, loadUnfinishedGame } from "@/lib/storage/localGameStorage";

export function HomeScreen() {
  const { dispatch } = useGame();
  const canContinue = useSyncExternalStore(
    (notify) => {
      window.addEventListener("storage", notify);
      return () => window.removeEventListener("storage", notify);
    },
    hasUnfinishedGame,
    () => false,
  );

  return (
    <div className="grid gap-5">
      <Card className="grid gap-6 text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-3xl bg-teal-300 text-slate-950">
          <ShieldQuestion aria-hidden className="size-9" />
        </div>
        <div className="grid gap-3">
          <p className="text-sm font-bold uppercase tracking-[0.35em] text-teal-200">Pass-and-play mystery</p>
          <h1 className="text-5xl font-black tracking-tight text-white sm:text-6xl">Spy</h1>
          <p className="mx-auto max-w-2xl text-lg leading-8 text-slate-300">
            One shared device, one hidden spy, and one secret everyone else knows. Pass the screen privately, then
            question your friends in person.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Button onClick={() => dispatch({ type: "START_NEW_GAME" })}>
            <Play aria-hidden className="mr-2 inline size-5" />
            Start Game
          </Button>
          {canContinue ? (
            <Button
              variant="secondary"
              onClick={() => {
                const restored = loadUnfinishedGame();
                if (restored) dispatch({ type: "RESTORE_GAME", state: restored });
              }}
            >
              <RotateCcw aria-hidden className="mr-2 inline size-5" />
              Continue Previous Game
            </Button>
          ) : null}
        </div>
      </Card>

      <Card className="grid gap-3">
        <h2 className="text-2xl font-black text-white">How to Play</h2>
        <ul className="grid gap-2 text-sm leading-6 text-slate-300">
          <li>Add everyone&apos;s names, pick a secret category, and pass the device for private role reveals.</li>
          <li>Regular players know the secret. The spy does not.</li>
          <li>Discuss out loud, ask careful questions, then pass the device again for private voting.</li>
          <li>If the group finds the spy, the spy may get one final guess when that setting is enabled.</li>
        </ul>
      </Card>
    </div>
  );
}
