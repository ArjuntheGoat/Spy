import type { GameState } from "@/features/game/types";

const STORAGE_KEY = "spy.unfinishedGame";
const PRIVATE_PHASES = new Set(["role_reveal", "voting", "spy_guess"]);

export function saveUnfinishedGame(state: GameState): void {
  if (typeof window === "undefined") {
    return;
  }

  if (state.phase === "game_result") {
    window.localStorage.removeItem(STORAGE_KEY);
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadUnfinishedGame(): GameState | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as GameState;

    if (PRIVATE_PHASES.has(parsed.phase)) {
      return {
        ...parsed,
        phase: parsed.phase === "role_reveal" ? "role_handoff" : "vote_handoff",
        privacyCoverVisible: true,
      };
    }

    return {
      ...parsed,
      privacyCoverVisible: parsed.phase.includes("handoff") || parsed.privacyCoverVisible,
    };
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function clearUnfinishedGame(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

export function hasUnfinishedGame(): boolean {
  return typeof window !== "undefined" && window.localStorage.getItem(STORAGE_KEY) !== null;
}
