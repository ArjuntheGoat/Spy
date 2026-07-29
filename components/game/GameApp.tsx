"use client";

import { useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { DiscussionReadyScreen, DiscussionScreen } from "./DiscussionScreen";
import { FinalResultsScreen } from "./FinalResultsScreen";
import { GameSettings } from "./GameSettings";
import { HomeScreen } from "./HomeScreen";
import { PlayerSetup } from "./PlayerSetup";
import { PrivacyCover } from "./PrivacyCover";
import { RoleHandoff } from "./RoleHandoff";
import { RoleReveal } from "./RoleReveal";
import { RoundResultScreen } from "./RoundResultScreen";
import { SpyGuessScreen } from "./SpyGuessScreen";
import { VoteHandoff, VoteResultScreen, VotingScreen } from "./VotingScreens";
import { useGame } from "@/features/game/GameProvider";

function PreparingRound() {
  const { dispatch } = useGame();

  useEffect(() => {
    dispatch({ type: "PREPARE_ROUND" });
  }, [dispatch]);

  return (
    <Card className="text-center">
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-200">Preparing</p>
      <h1 className="mt-3 text-3xl font-black text-white">Shuffling roles...</h1>
    </Card>
  );
}

function PhaseScreen() {
  const { state } = useGame();

  switch (state.phase) {
    case "home":
      return <HomeScreen />;
    case "setup_players":
      return <PlayerSetup />;
    case "setup_settings":
      return <GameSettings />;
    case "prepare_roles":
      return <PreparingRound />;
    case "role_handoff":
      return <RoleHandoff />;
    case "role_reveal":
      return <RoleReveal />;
    case "discussion_ready":
      return <DiscussionReadyScreen />;
    case "discussion":
      return <DiscussionScreen />;
    case "vote_handoff":
      return <VoteHandoff />;
    case "voting":
      return <VotingScreen />;
    case "vote_result":
      return <VoteResultScreen />;
    case "spy_guess":
      return <SpyGuessScreen />;
    case "round_result":
      return <RoundResultScreen />;
    case "game_result":
      return <FinalResultsScreen />;
    default:
      return null;
  }
}

export function GameApp() {
  const { state } = useGame();

  return (
    <AppShell>
      <PhaseScreen />
      {state.privacyCoverVisible ? <PrivacyCover /> : null}
    </AppShell>
  );
}
