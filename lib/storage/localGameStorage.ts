import type { ActiveRound, GamePhase, GameState, TimerState } from "@/features/game/types";

const STORAGE_KEY = "spy.unfinishedGame";

function migratePhase(phase: string): GamePhase {
  if (phase === "role_handoff") {
    return "role_reveal";
  }

  if (phase === "vote_handoff") {
    return "voting";
  }

  if (phase === "discussion_ready") {
    return "discussion";
  }

  return phase as GamePhase;
}

function migrateTimer(round: (ActiveRound & { discussion?: TimerState }) | null): ActiveRound | null {
  if (!round) {
    return null;
  }

  if (round.timer) {
    return round;
  }

  const { discussion, ...rest } = round;

  return {
    ...rest,
    timer: discussion ?? {
      durationSeconds: 300,
      remainingSeconds: 300,
      running: false,
    },
  };
}

function isContinuablePhase(phase: GamePhase): boolean {
  return phase !== "home" && phase !== "game_result";
}

export function saveUnfinishedGame(state: GameState): void {
  if (typeof window === "undefined") {
    return;
  }

  if (!isContinuablePhase(state.phase)) {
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
    const parsed = JSON.parse(raw) as GameState & {
      privacyCoverVisible?: boolean;
      currentRound: (ActiveRound & { discussion?: TimerState }) | null;
    };

    const phase = migratePhase(parsed.phase);

    if (!isContinuablePhase(phase)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return {
      id: parsed.id,
      phase,
      players: parsed.players,
      settings: parsed.settings,
      rounds: parsed.rounds.map((round) => ({
        ...round,
        endedByTimeout: round.endedByTimeout ?? false,
      })),
      currentRound: migrateTimer(parsed.currentRound),
      scores: parsed.scores,
      createdAt: parsed.createdAt,
      updatedAt: parsed.updatedAt,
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
  return loadUnfinishedGame() !== null;
}
