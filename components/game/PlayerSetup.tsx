"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldShell, TextInput } from "@/components/ui/Field";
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
    <Card className="grid gap-5">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-200">Setup</p>
        <h1 className="mt-2 text-3xl font-black text-white">Who is playing?</h1>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Add {MIN_PLAYERS} to {MAX_PLAYERS} players. Names must be unique.
        </p>
      </div>

      <div className="grid gap-3">
        {names.map((name, index) => (
          <div key={index} className="grid grid-cols-[1fr_auto] gap-2">
            <FieldShell label={`Player ${index + 1}`}>
              <TextInput
                value={name}
                onChange={(event) => updateName(index, event.target.value)}
                placeholder="Enter name"
                autoComplete="off"
              />
            </FieldShell>
            <div className="flex items-end gap-1">
              <Button variant="ghost" className="px-3" onClick={() => moveName(index, -1)} aria-label="Move up">
                <ArrowUp aria-hidden className="size-5" />
              </Button>
              <Button variant="ghost" className="px-3" onClick={() => moveName(index, 1)} aria-label="Move down">
                <ArrowDown aria-hidden className="size-5" />
              </Button>
              <Button
                variant="ghost"
                className="px-3 text-rose-200"
                onClick={() => removeName(index)}
                aria-label="Remove player"
                disabled={names.length <= MIN_PLAYERS}
              >
                <Trash2 aria-hidden className="size-5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {error ? <p className="rounded-2xl bg-rose-500/15 p-3 text-sm font-bold text-rose-200">{error}</p> : null}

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
