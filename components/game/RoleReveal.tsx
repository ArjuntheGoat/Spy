"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { DepartingRoleSnapshot, RoleRevealContent } from "./DepartingRoleCard";
import { useGame } from "@/features/game/GameProvider";
import { getCurrentRevealPlayer, getRoleForPlayer } from "@/features/game/selectors";

type RoleRevealProps = {
  onDepart: (snapshot: DepartingRoleSnapshot) => void;
};

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function RoleReveal({ onDepart }: RoleRevealProps) {
  const { state, dispatch } = useGame();
  const [revealed, setRevealed] = useState(false);
  const [locking, setLocking] = useState(false);
  const player = getCurrentRevealPlayer(state);
  const round = state.currentRound;

  if (!player || !round) {
    return null;
  }

  const role = getRoleForPlayer(round.roles, player.id);
  const playerName = player.name;
  const secretValue = round.secret.value;
  const roundNumber = round.roundNumber;
  const playerRole = role.role;

  function hideRole() {
    if (locking) {
      return;
    }

    setLocking(true);

    const snapshot: DepartingRoleSnapshot = {
      playerName,
      role: playerRole,
      secretValue,
      roundNumber,
    };

    if (!prefersReducedMotion()) {
      onDepart(snapshot);
    }

    setRevealed(false);
    dispatch({ type: "HIDE_ROLE" });
  }

  function handleCardActivate() {
    if (locking) {
      return;
    }

    if (revealed) {
      hideRole();
      return;
    }

    setRevealed(true);
  }

  return (
    <div className="role-flip-scene mx-auto w-full max-w-md">
      <div className={`role-flip-card ${revealed ? "is-flipped" : ""}`}>
        <div
          role="button"
          tabIndex={revealed ? -1 : 0}
          className="role-flip-face cursor-pointer"
          aria-label={`Reveal private role for ${playerName}`}
          onClick={handleCardActivate}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              handleCardActivate();
            }
          }}
        >
          <p className="eyebrow">Round {roundNumber}</p>
          <div className="mx-auto grid size-16 place-items-center rounded-3xl bg-[var(--accent)] text-white">
            <Eye aria-hidden className="size-8" />
          </div>
          <div>
            <h1 className="font-display text-4xl text-white">Pass to {playerName}</h1>
            <p className="mt-3 text-sm leading-6 text-zinc-300">
              Everyone else look away, then tap the card to reveal the private role.
            </p>
          </div>
          <p className="eyebrow">Tap to reveal</p>
        </div>

        <div
          role="button"
          tabIndex={revealed ? 0 : -1}
          className="role-flip-face role-flip-face-back cursor-pointer"
          aria-label="Hide role and continue to the next player"
          onClick={handleCardActivate}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              handleCardActivate();
            }
          }}
        >
          <RoleRevealContent
            playerName={playerName}
            role={playerRole}
            secretValue={secretValue}
            actions={<p className="eyebrow">Tap to hide</p>}
          />
        </div>
      </div>
    </div>
  );
}
