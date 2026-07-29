"use client";

import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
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

  useEffect(() => {
    const restored = loadUnfinishedGame();

    if (restored) {
      dispatch({ type: "RESTORE_GAME", state: restored });
    }
  }, []);

  useEffect(() => {
    saveUnfinishedGame(state);
  }, [state]);

  useEffect(() => {
    const hidePrivateContent = () => dispatch({ type: "SHOW_PRIVACY_COVER" });
    window.addEventListener("blur", hidePrivateContent);
    document.addEventListener("visibilitychange", hidePrivateContent);

    return () => {
      window.removeEventListener("blur", hidePrivateContent);
      document.removeEventListener("visibilitychange", hidePrivateContent);
    };
  }, []);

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
