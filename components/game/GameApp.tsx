"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PromptCard } from "@/components/ui/PromptCard";
import { DepartingRoleCard, type DepartingRoleSnapshot } from "./DepartingRoleCard";
import { FinalResultsScreen } from "./FinalResultsScreen";
import { GameSettings } from "./GameSettings";
import { HomeScreen } from "./HomeScreen";
import { PlayerSetup } from "./PlayerSetup";
import { RoleReveal } from "./RoleReveal";
import { RoundResultScreen } from "./RoundResultScreen";
import { RoundTimerBar } from "./RoundTimerBar";
import { SpyGuessScreen } from "./SpyGuessScreen";
import { VoteResultScreen, VotingScreen } from "./VotingScreens";
import { useGame } from "@/features/game/GameProvider";
import { TIMER_TICK_PHASES } from "@/features/game/state-machine";

function PreparingRound() {
  const { dispatch } = useGame();

  useEffect(() => {
    dispatch({ type: "PREPARE_ROUND" });
  }, [dispatch]);

  return (
    <PromptCard eyebrow="Preparing">
      <h1 className="font-display text-4xl text-white">Shuffling roles</h1>
      <p className="text-sm text-zinc-400">Hand the device around when the first card appears.</p>
    </PromptCard>
  );
}

function PhaseScreen({ onRoleDepart }: { onRoleDepart: (snapshot: DepartingRoleSnapshot) => void }) {
  const { state } = useGame();
  const revealKey = state.currentRound
    ? `${state.currentRound.roundNumber}-${state.currentRound.revealIndex}`
    : "reveal";
  const voteKey = state.currentRound
    ? `${state.currentRound.roundNumber}-${state.currentRound.voteIndex}`
    : "vote";

  let content: React.ReactNode = null;

  switch (state.phase) {
    case "home":
      content = <HomeScreen />;
      break;
    case "setup_players":
      content = <PlayerSetup />;
      break;
    case "setup_settings":
      content = <GameSettings />;
      break;
    case "prepare_roles":
      content = <PreparingRound />;
      break;
    case "role_reveal":
      // No screen transition here — role cards handle their own motion.
      return <RoleReveal key={revealKey} onDepart={onRoleDepart} />;
    case "discussion":
      // Timer-only screen is rendered by RoundTimerBar.
      return null;
    case "voting":
      content = <VotingScreen key={voteKey} />;
      break;
    case "vote_result":
      content = <VoteResultScreen />;
      break;
    case "spy_guess":
      content = <SpyGuessScreen />;
      break;
    case "round_result":
      content = <RoundResultScreen />;
      break;
    case "game_result":
      content = <FinalResultsScreen />;
      break;
    default:
      content = null;
  }

  return (
    <div key={state.phase} className="phase-screen">
      {content}
    </div>
  );
}

function RoundTimerTicker() {
  const { state, dispatch } = useGame();
  const running =
    Boolean(state.currentRound?.timer.running) && TIMER_TICK_PHASES.includes(state.phase);

  useEffect(() => {
    if (!running) {
      return;
    }

    const id = window.setInterval(() => dispatch({ type: "TICK_TIMER", seconds: 1 }), 1000);
    return () => window.clearInterval(id);
  }, [dispatch, running]);

  return null;
}

export function GameApp() {
  const [departingRole, setDepartingRole] = useState<DepartingRoleSnapshot | null>(null);

  return (
    <AppShell>
      <RoundTimerTicker />
      <RoundTimerBar />
      {departingRole ? (
        <DepartingRoleCard snapshot={departingRole} onFinished={() => setDepartingRole(null)} />
      ) : null}
      <PhaseScreen onRoleDepart={setDepartingRole} />
    </AppShell>
  );
}
