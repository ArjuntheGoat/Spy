"use client";

import { UserRound } from "lucide-react";
import { SpyIcon } from "@/components/ui/SpyIcon";
import type { Role } from "@/features/game/types";

export type DepartingRoleSnapshot = {
  playerName: string;
  role: Role;
  secretValue: string;
  roundNumber: number;
};

export function RoleRevealContent({
  playerName,
  role,
  secretValue,
  actions,
}: {
  playerName: string;
  role: Role;
  secretValue: string;
  actions?: React.ReactNode;
}) {
  const isSpy = role === "spy";

  return (
    <>
      <p className="eyebrow text-zinc-400">{playerName}</p>
      <div
        className={`mx-auto grid size-20 place-items-center overflow-hidden rounded-3xl ${
          isSpy ? "bg-black p-2" : "bg-[var(--accent)] text-white"
        }`}
      >
        {isSpy ? <SpyIcon className="size-16" /> : <UserRound aria-hidden className="size-8" />}
      </div>
      <div>
        {isSpy ? (
          <>
            <h1 className="font-display text-5xl text-[var(--accent-soft)]">You are the spy</h1>
            <p className="mt-4 text-zinc-300">You do not know the secret. Listen carefully and blend in.</p>
          </>
        ) : (
          <>
            <h1 className="font-display text-4xl text-white">Regular player</h1>
            <p className="eyebrow mt-4">The secret is</p>
            <p className="mt-2 rounded-3xl border border-red-700 bg-black p-5 font-display text-4xl text-[var(--accent-soft)]">
              {secretValue}
            </p>
          </>
        )}
      </div>
      {actions}
    </>
  );
}

export function DepartingRoleCard({
  snapshot,
  onFinished,
}: {
  snapshot: DepartingRoleSnapshot;
  onFinished: () => void;
}) {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center px-4">
      <div
        className="role-deck-item is-exiting w-full max-w-md"
        onAnimationEnd={(event) => {
          if (event.animationName === "role-card-exit") {
            onFinished();
          }
        }}
      >
        <div className="role-flip-face static-departing-face">
          <RoleRevealContent
            playerName={snapshot.playerName}
            role={snapshot.role}
            secretValue={snapshot.secretValue}
          />
        </div>
      </div>
    </div>
  );
}
