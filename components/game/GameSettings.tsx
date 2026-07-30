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

const ruleToggles: Array<[string, keyof GameSettingsType]> = [
  ["Spy may guess after being caught", "spyMayGuess"],
  ["Anonymous voting", "anonymousVoting"],
  ["Randomize player order each round", "randomizePlayerOrderEachRound"],
  ["Allow self-voting", "allowSelfVote"],
];

function normalizeSettings(settings: GameSettingsType): GameSettingsType {
  if (settings.secretType === "locations" && settings.categoryId !== "custom") {
    return { ...settings, categoryId: "all" };
  }
  return settings;
}

export function GameSettings() {
  const { state, dispatch } = useGame();
  const [settings, setSettings] = useState<GameSettingsType>(() => normalizeSettings(state.settings));
  const [customText, setCustomText] = useState(settings.customSecrets.join("\n"));
  const [error, setError] = useState<string | null>(null);
  const categories = useMemo(() => getCategories(settings.secretType), [settings.secretType]);

  function update(partial: Partial<GameSettingsType>) {
    setSettings((current) => normalizeSettings({ ...current, ...partial }));
  }

  function submit() {
    const candidate = normalizeSettings({
      ...settings,
      customSecrets: parseCustomSecrets(customText),
    });
    const result = gameSettingsSchema.safeParse(candidate);

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check the settings.");
      return;
    }

    setError(null);
    dispatch({ type: "SET_SETTINGS", settings: result.data });
  }

  return (
    <Card className="mx-auto grid w-full max-w-2xl gap-6">
      <div>
        <p className="eyebrow">Game settings</p>
        <h1 className="font-display mt-2 text-4xl text-white">Choose the rules</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-300">
          Defaults: one spy, no self-votes, ties favor the spy, and a caught spy gets one guess.
        </p>
      </div>

      <div className="grid items-start gap-x-4 gap-y-5 sm:grid-cols-2">
        <FieldShell label="Secret type">
          <Select
            value={settings.secretType}
            onChange={(event) => {
              const secretType = event.target.value as SecretType;
              update({
                secretType,
                categoryId:
                  secretType === "locations"
                    ? "all"
                    : (getCategories(secretType)[0]?.id ?? defaultSettings.categoryId),
              });
            }}
          >
            <option value="locations">Locations</option>
            <option value="words">Words</option>
          </Select>
        </FieldShell>

        <FieldShell
          label={settings.secretType === "locations" ? "Location pool" : "Category"}
          hint={
            settings.secretType === "locations" && settings.categoryId !== "custom"
              ? "Picks randomly from every location so the spy cannot narrow by category."
              : undefined
          }
        >
          <Select
            value={
              settings.secretType === "locations" && settings.categoryId !== "custom"
                ? "all"
                : settings.categoryId
            }
            onChange={(event) => update({ categoryId: event.target.value })}
          >
            {settings.secretType === "locations" ? (
              <option value="all">All locations</option>
            ) : (
              categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))
            )}
            <option value="custom">Custom list</option>
          </Select>
        </FieldShell>

        <FieldShell label="Round timer">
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

        <FieldShell label="Number of spies">
          <Select value={settings.spiesCount} onChange={(event) => update({ spiesCount: Number(event.target.value) })}>
            <option value={1}>1 spy</option>
          </Select>
        </FieldShell>
      </div>

      <p className="rounded-2xl border border-red-950/70 bg-black/35 px-4 py-3 text-xs leading-5 text-zinc-400">
        If time runs out before the spy is voted out, the spy wins. Version one supports one spy per round.
      </p>

      {settings.categoryId === "custom" ? (
        <FieldShell label="Custom secrets" hint="Enter one secret per line or separate them with commas.">
          <TextArea value={customText} onChange={(event) => setCustomText(event.target.value)} />
        </FieldShell>
      ) : null}

      <div className="grid gap-2 sm:grid-cols-2">
        {ruleToggles.map(([label, key]) => (
          <label
            key={key}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-red-950/80 bg-black/40 px-4 transition hover:border-red-800 hover:bg-red-950/30"
          >
            <input
              type="checkbox"
              className="size-5 shrink-0 cursor-pointer accent-[var(--accent)]"
              checked={Boolean(settings[key])}
              onChange={(event) => update({ [key]: event.target.checked } as Partial<GameSettingsType>)}
            />
            <span className="text-sm leading-5 text-zinc-200">{label}</span>
          </label>
        ))}
      </div>

      {error ? (
        <p className="rounded-2xl border border-red-800/60 bg-red-950/50 p-3 text-sm font-bold text-red-300">{error}</p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <Button variant="secondary" onClick={() => dispatch({ type: "BACK_TO_PLAYERS" })}>
          Back
        </Button>
        <Button onClick={submit}>Prepare Roles</Button>
      </div>
    </Card>
  );
}
