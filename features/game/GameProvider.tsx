"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { createInitialGameState } from "./defaults";
import { gameReducer } from "./reducer";
import type { GameAction, GameState } from "./types";
import { loadUnfinishedGame, saveUnfinishedGame } from "@/lib/storage/localGameStorage";

type GameContextValue = {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
};

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialGameState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const restored = loadUnfinishedGame();

    if (restored) {
      dispatch({ type: "RESTORE_GAME", state: restored });
    }

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    saveUnfinishedGame(state);
  }, [hydrated, state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);

  if (!context) {
    throw new Error("useGame must be used within GameProvider.");
  }

  return context;
}
