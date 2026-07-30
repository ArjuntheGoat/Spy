"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextInput } from "@/components/ui/Field";
import { useGame } from "@/features/game/GameProvider";
import { MAX_PLAYERS, MIN_PLAYERS, normalizeNames, playerNamesSchema } from "@/lib/validation/players";

export function PlayerSetup() {
  const { dispatch } = useGame();
  const [names, setNames] = useState(["", "", ""]);
  const [error, setError] = useState<string | null>(null);

  function updateName(index: number, value: string) {
    setNames((current) => current.map((name, itemIndex) => (itemIndex === index ? value : name)));
  }

  function removeName(index: number) {
    setNames((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  function moveName(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= names.length) return;

    setNames((current) => {
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
  }

  function continueToSettings() {
    const normalized = normalizeNames(names);
    const result = playerNamesSchema.safeParse(normalized);

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check the player list.");
      return;
    }

    setError(null);
    dispatch({ type: "SET_PLAYERS", names: result.data });
  }

  return (
    <Card className="grid gap-6">
      <div>
        <p className="eyebrow">Setup</p>
        <h1 className="font-display mt-2 text-4xl text-white">Who is playing?</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-300">
          Add {MIN_PLAYERS} to {MAX_PLAYERS} players. Names must be unique.
        </p>
      </div>

      <div className="grid gap-3">
        {names.map((name, index) => (
          <div
            key={index}
            className="grid grid-cols-[auto_1fr_auto] items-center gap-2 rounded-2xl border border-red-950/70 bg-black/35 p-2"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-red-950/80 font-display text-sm text-red-300">
              {index + 1}
            </span>
            <TextInput
              value={name}
              onChange={(event) => updateName(index, event.target.value)}
              placeholder="Enter name"
              autoComplete="off"
              aria-label={`Player ${index + 1}`}
              className="!min-h-11 !border-transparent !bg-transparent !px-0 !pl-0.5"
            />
            <div className="flex gap-1">
              <Button variant="ghost" className="min-h-10 px-2.5" onClick={() => moveName(index, -1)} aria-label="Move up">
                <ArrowUp aria-hidden className="size-4" />
              </Button>
              <Button variant="ghost" className="min-h-10 px-2.5" onClick={() => moveName(index, 1)} aria-label="Move down">
                <ArrowDown aria-hidden className="size-4" />
              </Button>
              <Button
                variant="ghost"
                className="min-h-10 px-2.5 text-red-300"
                onClick={() => removeName(index)}
                aria-label="Remove player"
                disabled={names.length <= MIN_PLAYERS}
              >
                <Trash2 aria-hidden className="size-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {error ? <p className="rounded-2xl border border-red-800/60 bg-red-950/50 p-3 text-sm font-bold text-red-300">{error}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          variant="secondary"
          onClick={() => setNames((current) => [...current, ""])}
          disabled={names.length >= MAX_PLAYERS}
        >
          <Plus aria-hidden className="mr-2 inline size-5" />
          Add Player
        </Button>
        <Button onClick={continueToSettings}>Continue</Button>
      </div>
    </Card>
  );
}
