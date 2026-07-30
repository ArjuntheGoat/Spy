"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/Field";
import { PromptCard } from "@/components/ui/PromptCard";
import { useGame } from "@/features/game/GameProvider";
import { getPlayerById } from "@/features/game/selectors";

export function SpyGuessScreen() {
  const { state, dispatch } = useGame();
  const [guess, setGuess] = useState("");
  const spyGuess = state.currentRound?.spyGuess;

  if (!spyGuess) {
    return null;
  }

  const spy = getPlayerById(state, spyGuess.spyPlayerId);

  return (
    <PromptCard eyebrow="Final spy guess">
      <h1 className="font-display text-4xl text-white">Pass to {spy.name}</h1>
      <p className="text-sm leading-6 text-zinc-300">
        The group found the spy. One guess for the secret — then the truth is revealed.
      </p>
      <TextInput
        value={guess}
        onChange={(event) => setGuess(event.target.value)}
        placeholder="Enter the secret"
        aria-label="Spy guess"
        autoComplete="off"
      />
      <Button
        className="min-h-14 text-lg"
        disabled={!guess.trim()}
        onClick={() => dispatch({ type: "SUBMIT_SPY_GUESS", guess })}
      >
        Submit One Guess
      </Button>
    </PromptCard>
  );
}
