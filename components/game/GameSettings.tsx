"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldShell, Select, TextArea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { useGame } from "@/features/game/GameProvider";
import type { GameSettings as GameSettingsType, SecretType, TieRule } from "@/features/game/types";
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
  if (settings.categoryId !== "custom") {
    return { ...settings, categoryId: "all" };
  }
  return settings;
}

export function GameSettings() {
  const { state, dispatch } = useGame();
  const { showError } = useToast();
  const [settings, setSettings] = useState<GameSettingsType>(() => normalizeSettings(state.settings));
  const [customText, setCustomText] = useState(settings.customSecrets.join("\n"));
  const [customEditorOpen, setCustomEditorOpen] = useState(false);
  const [customEditorLeaving, setCustomEditorLeaving] = useState(false);
  const customCount = parseCustomSecrets(customText).length;
  const customEditorVisible = customEditorOpen || customEditorLeaving;
  const poolLabel = settings.secretType === "locations" ? "Location pool" : "Word pool";
  const allPoolLabel = settings.secretType === "locations" ? "All locations" : "All words";

  function openCustomEditor() {
    setCustomEditorLeaving(false);
    setCustomEditorOpen(true);
  }

  function closeCustomEditor() {
    if (!customEditorOpen || customEditorLeaving) return;
    setCustomEditorLeaving(true);
    setCustomEditorOpen(false);
  }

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
      showError(result.error.issues[0]?.message ?? "Check the settings.");
      if (candidate.categoryId === "custom") {
        openCustomEditor();
      }
      return;
    }

    dispatch({ type: "SET_SETTINGS", settings: result.data });
  }

  return (
    <Card className="relative mx-auto grid w-full max-w-2xl gap-6 overflow-hidden">
      <div>
        <p className="eyebrow">Game settings</p>
        <h1 className="font-display mt-2 text-4xl text-white">Choose the rules</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-300">
          Defaults: one spy, no self-votes, ties favor the spy, and a caught spy gets one guess.
        </p>
      </div>

      <div className="grid gap-5">
        <div className="grid grid-cols-1 items-start gap-x-4 gap-y-5 sm:grid-cols-2">
          <FieldShell label="Secret type">
            <Select
              value={settings.secretType}
              onChange={(event) => {
                const secretType = event.target.value as SecretType;
                update({
                  secretType,
                  categoryId: settings.categoryId === "custom" ? "custom" : "all",
                });
                setCustomEditorLeaving(false);
                setCustomEditorOpen(false);
              }}
            >
              <option value="locations">Locations</option>
              <option value="words">Words</option>
            </Select>
          </FieldShell>

          <FieldShell label={poolLabel}>
            <Select
              value={settings.categoryId === "custom" ? "custom" : "all"}
              onChange={(event) => {
                const categoryId = event.target.value;
                update({ categoryId });
                if (categoryId === "custom") {
                  openCustomEditor();
                } else {
                  closeCustomEditor();
                }
              }}
            >
              <option value="all">{allPoolLabel}</option>
              <option value="custom">Custom list</option>
            </Select>
          </FieldShell>
        </div>

        <div className="grid grid-cols-1 items-start gap-x-4 gap-y-5 sm:grid-cols-2">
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
            <Select
              value={settings.roundsTotal}
              onChange={(event) => update({ roundsTotal: Number(event.target.value) })}
            >
              {Array.from({ length: 12 }, (_, index) => index + 1).map((rounds) => (
                <option key={rounds} value={rounds}>
                  {rounds}
                </option>
              ))}
            </Select>
          </FieldShell>
        </div>

        <div className="grid grid-cols-1 items-start gap-x-4 gap-y-5 sm:grid-cols-2">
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
      </div>

      {settings.categoryId === "custom" ? (
        <button
          type="button"
          onClick={() => openCustomEditor()}
          className="flex min-h-[3.25rem] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-red-900/50 bg-black/80 px-4 text-left text-sm text-zinc-200 transition hover:border-red-700"
        >
          <span>
            Custom list · {customCount} secret{customCount === 1 ? "" : "s"}
          </span>
          <span className="font-bold text-[var(--accent-soft)]">Edit</span>
        </button>
      ) : (
        <p className="rounded-2xl border border-red-950/70 bg-black/35 px-4 py-3 text-xs leading-5 text-zinc-400">
          If time runs out before the spy is voted out, the spy wins. Version one supports one spy per round.
        </p>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {ruleToggles.map(([label, key]) => (
          <label
            key={key}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-red-950/80 bg-black/40 px-4 py-2.5 transition hover:border-red-800 hover:bg-red-950/30"
          >
            <input
              type="checkbox"
              className="size-5 shrink-0 cursor-pointer accent-[var(--accent)]"
              checked={Boolean(settings[key])}
              onChange={(event) => update({ [key]: event.target.checked } as Partial<GameSettingsType>)}
            />
            <span className="text-left text-sm leading-5 text-zinc-200">{label}</span>
          </label>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button variant="secondary" onClick={() => dispatch({ type: "BACK_TO_PLAYERS" })}>
          Back
        </Button>
        <Button onClick={submit}>Prepare Roles</Button>
      </div>

      {customEditorVisible ? (
        <div
          className={`custom-list-panel absolute inset-0 z-10 flex flex-col gap-4 bg-[#0c0c0c] p-5 sm:p-6 ${
            customEditorLeaving ? "is-leaving" : ""
          }`}
          onAnimationEnd={(event) => {
            if (event.animationName === "custom-list-exit") {
              setCustomEditorLeaving(false);
            }
          }}
        >
          <div>
            <p className="eyebrow">Custom list</p>
            <h2 className="font-display mt-2 text-3xl text-white">Add your secrets</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-400">
              Enter one secret per line or separate them with commas.
            </p>
          </div>
          <TextArea
            className="!min-h-0 flex-1 resize-none"
            value={customText}
            onChange={(event) => setCustomText(event.target.value)}
            placeholder={"Airport\nHospital\nLibrary"}
          />
          <Button onClick={closeCustomEditor}>Done</Button>
        </div>
      ) : null}
    </Card>
  );
}
