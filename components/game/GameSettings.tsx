"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldShell, Select, TextArea } from "@/components/ui/Field";
import { defaultSettings } from "@/features/game/defaults";
import { useGame } from "@/features/game/GameProvider";
import type { GameSettings as GameSettingsType, SecretType, TieRule } from "@/features/game/types";
import { getCategories } from "@/lib/content/secrets";
import { gameSettingsSchema, parseCustomSecrets } from "@/lib/validation/settings";

const durations = [
  { label: "2 minutes", value: 120 },
  { label: "3 minutes", value: 180 },
  { label: "5 minutes", value: 300 },
  { label: "8 minutes", value: 480 },
  { label: "10 minutes", value: 600 },
  { label: "15 minutes", value: 900 },
];

export function GameSettings() {
  const { state, dispatch } = useGame();
  const [settings, setSettings] = useState<GameSettingsType>(state.settings);
  const [customText, setCustomText] = useState(settings.customSecrets.join("\n"));
  const [error, setError] = useState<string | null>(null);
  const categories = useMemo(() => getCategories(settings.secretType), [settings.secretType]);

  function update(partial: Partial<GameSettingsType>) {
    setSettings((current) => ({ ...current, ...partial }));
  }

  function submit() {
    const candidate = {
      ...settings,
      customSecrets: parseCustomSecrets(customText),
    };
    const result = gameSettingsSchema.safeParse(candidate);

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check the settings.");
      return;
    }

    setError(null);
    dispatch({ type: "SET_SETTINGS", settings: result.data });
  }

  return (
    <Card className="grid gap-5">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-200">Game settings</p>
        <h1 className="mt-2 text-3xl font-black text-white">Choose the rules</h1>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Default rules: one spy, no self-votes, ties favor the spy, and a correctly accused spy gets one guess.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FieldShell label="Secret type">
          <Select
            value={settings.secretType}
            onChange={(event) => {
              const secretType = event.target.value as SecretType;
              update({
                secretType,
                categoryId: getCategories(secretType)[0]?.id ?? defaultSettings.categoryId,
              });
            }}
          >
            <option value="locations">Locations</option>
            <option value="words">Words</option>
          </Select>
        </FieldShell>

        <FieldShell label="Category">
          <Select value={settings.categoryId} onChange={(event) => update({ categoryId: event.target.value })}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
            <option value="custom">Custom list</option>
          </Select>
        </FieldShell>

        <FieldShell label="Discussion duration">
          <Select
            value={settings.discussionSeconds}
            onChange={(event) => update({ discussionSeconds: Number(event.target.value) })}
          >
            {durations.map((duration) => (
              <option key={duration.value} value={duration.value}>
                {duration.label}
              </option>
            ))}
          </Select>
        </FieldShell>

        <FieldShell label="Rounds">
          <Select value={settings.roundsTotal} onChange={(event) => update({ roundsTotal: Number(event.target.value) })}>
            {Array.from({ length: 12 }, (_, index) => index + 1).map((rounds) => (
              <option key={rounds} value={rounds}>
                {rounds}
              </option>
            ))}
          </Select>
        </FieldShell>

        <FieldShell label="Tie rule">
          <Select value={settings.tieRule} onChange={(event) => update({ tieRule: event.target.value as TieRule })}>
            <option value="spy_wins">Tie favors spy</option>
            <option value="revote">Tie requires revote</option>
          </Select>
        </FieldShell>

        <FieldShell label="Number of spies" hint="Version one supports one spy per round.">
          <Select value={settings.spiesCount} onChange={(event) => update({ spiesCount: Number(event.target.value) })}>
            <option value={1}>1 spy</option>
          </Select>
        </FieldShell>
      </div>

      {settings.categoryId === "custom" ? (
        <FieldShell label="Custom secrets" hint="Enter one secret per line or separate them with commas.">
          <TextArea value={customText} onChange={(event) => setCustomText(event.target.value)} />
        </FieldShell>
      ) : null}

      <div className="grid gap-3 rounded-2xl bg-white/5 p-4 text-sm text-slate-200">
        {[
          ["Spy may guess after being caught", "spyMayGuess"],
          ["Anonymous voting", "anonymousVoting"],
          ["Randomize player order each round", "randomizePlayerOrderEachRound"],
          ["Allow self-voting", "allowSelfVote"],
        ].map(([label, key]) => (
          <label key={key} className="flex min-h-10 items-center gap-3">
            <input
              type="checkbox"
              className="size-5 accent-teal-300"
              checked={Boolean(settings[key as keyof GameSettingsType])}
              onChange={(event) => update({ [key]: event.target.checked } as Partial<GameSettingsType>)}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>

      {error ? <p className="rounded-2xl bg-rose-500/15 p-3 text-sm font-bold text-rose-200">{error}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <Button variant="secondary" onClick={() => dispatch({ type: "BACK_TO_PLAYERS" })}>
          Back
        </Button>
        <Button onClick={submit}>Prepare Roles</Button>
      </div>
    </Card>
  );
}
