"use client";

import { Play, RotateCcw } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SpyIcon } from "@/components/ui/SpyIcon";
import { useGame } from "@/features/game/GameProvider";
import { hasUnfinishedGame, loadUnfinishedGame } from "@/lib/storage/localGameStorage";

const steps = [
  "Add names and choose a secret category.",
  "Pass the device so each player privately sees their role.",
  "Discuss out loud, then vote before time runs out.",
  "If the spy is caught, they may get one final guess.",
];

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
      <Card className="grid gap-7 overflow-hidden text-center">
        <div className="mx-auto grid size-24 place-items-center rounded-[1.75rem] border border-red-800/70 bg-black p-3 shadow-[0_0_40px_rgba(225,6,0,0.25)]">
          <SpyIcon className="size-16" />
        </div>
        <div className="grid gap-3">
          <p className="eyebrow">Pass-and-play mystery</p>
          <h1 className="font-display text-6xl text-white sm:text-7xl">Spy</h1>
          <p className="mx-auto max-w-xl text-lg leading-8 text-zinc-300">
            One shared device. One hidden spy. Everyone else knows the secret — can you find the liar?
          </p>
        </div>
        <div className={`grid gap-3 ${canContinue ? "sm:grid-cols-2" : ""}`}>
          <Button className="min-h-14 text-lg" onClick={() => dispatch({ type: "START_NEW_GAME" })}>
            <Play aria-hidden className="mr-2 inline size-5" />
            Start Game
          </Button>
          {canContinue ? (
            <Button
              variant="secondary"
              className="min-h-14"
              onClick={() => {
                const restored = loadUnfinishedGame();
                if (!restored) {
                  return;
                }
                dispatch({ type: "RESTORE_GAME", state: restored });
              }}
            >
              <RotateCcw aria-hidden className="mr-2 inline size-5" />
              Continue Game
            </Button>
          ) : null}
        </div>
      </Card>

      <Card className="grid gap-4">
        <div>
          <p className="eyebrow">Quick rules</p>
          <h2 className="font-display mt-2 text-3xl text-white">How to Play</h2>
        </div>
        <ol className="grid gap-3">
          {steps.map((step, index) => (
            <li
              key={step}
              className="grid grid-cols-[auto_1fr] items-start gap-3 rounded-2xl border border-red-950/80 bg-black/40 px-4 py-3 text-left"
            >
              <span className="grid size-8 place-items-center rounded-full bg-[var(--accent)] font-display text-sm text-white">
                {index + 1}
              </span>
              <p className="pt-1 text-sm leading-6 text-zinc-300">{step}</p>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
