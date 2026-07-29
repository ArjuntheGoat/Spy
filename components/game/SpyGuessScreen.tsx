"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextInput } from "@/components/ui/Field";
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
    <Card className="grid gap-5 text-center">
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-rose-200">Final spy guess</p>
      <h1 className="text-3xl font-black text-white">Pass the device to {spy.name}</h1>
      <p className="text-sm leading-6 text-slate-300">
        The group found the spy. The spy gets one chance to name the secret before it is revealed.
      </p>
      <TextInput
        value={guess}
        onChange={(event) => setGuess(event.target.value)}
        placeholder="Enter the secret"
        aria-label="Spy guess"
        autoComplete="off"
      />
      <Button disabled={!guess.trim()} onClick={() => dispatch({ type: "SUBMIT_SPY_GUESS", guess })}>
        Submit One Guess
      </Button>
    </Card>
  );
}
