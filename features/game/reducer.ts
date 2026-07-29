import { createInitialGameState } from "./defaults";
import { assertTransition } from "./state-machine";
import type { ActiveRound, GameAction, GamePhase, GameState, Player, RoundSummary, SpyGuessState, Winner } from "./types";
import { assignRoles, createPlayerOrder, getSpyPlayerIds } from "./rules/roles";
import { selectSecret } from "./rules/secrets";
import { determineRoundWinner, applyRoundScore } from "./rules/scoring";
import { isSpyGuessCorrect } from "./rules/spyGuess";
import { resolveVotes } from "./rules/voting";
import { createId } from "@/lib/utils/ids";
import { normalizeNames, playerNamesSchema } from "@/lib/validation/players";
import { gameSettingsSchema } from "@/lib/validation/settings";

function stamp(state: GameState): GameState {
  return {
    ...state,
    updatedAt: new Date().toISOString(),
  };
}

function transition(state: GameState, phase: GamePhase): GameState {
  assertTransition(state.phase, phase);
  return stamp({ ...state, phase });
}

function createPlayers(names: string[]): Player[] {
  return normalizeNames(names).map((name, index) => ({
    id: createId("player"),
    name,
    order: index,
    active: true,
    timesSpy: 0,
    score: 0,
  }));
}

function getCurrentRound(state: GameState): ActiveRound {
  if (!state.currentRound) {
    throw new Error("No active round.");
  }

  return state.currentRound;
}

function completeRound(state: GameState, winner: Winner, spyGuess: SpyGuessState | null): GameState {
  const round = getCurrentRound(state);

  if (!round.voteResult) {
    throw new Error("Cannot complete a round before votes are resolved.");
  }

  const spyPlayerIds = getSpyPlayerIds(round.roles);
  const summary: RoundSummary = {
    roundNumber: round.roundNumber,
    secret: round.secret,
    spyPlayerIds,
    votes: round.votes,
    voteResult: round.voteResult,
    spyGuess,
    winner,
  };

  return transition(
    {
      ...state,
      players: applyRoundScore(state.players, winner, spyPlayerIds),
      rounds: [...state.rounds, summary],
      scores: {
        regularWins: state.scores.regularWins + (winner === "regulars" ? 1 : 0),
        spyWins: state.scores.spyWins + (winner === "spies" ? 1 : 0),
      },
      currentRound: {
        ...round,
        spyGuess,
        winner,
      },
    },
    "round_result",
  );
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "RESET_GAME":
      return createInitialGameState();

    case "START_NEW_GAME":
      return transition(createInitialGameState(), "setup_players");

    case "PLAY_AGAIN":
      return transition(
        {
          ...state,
          players: state.players.map((player) => ({ ...player, score: 0, timesSpy: 0 })),
          rounds: [],
          currentRound: null,
          scores: { regularWins: 0, spyWins: 0 },
        },
        "prepare_roles",
      );

    case "RESTORE_GAME":
      return action.state;

    case "SET_PLAYERS": {
      const names = normalizeNames(action.names);
      playerNamesSchema.parse(names);

      return transition(
        {
          ...state,
          players: createPlayers(names),
          currentRound: null,
          rounds: [],
          scores: { regularWins: 0, spyWins: 0 },
        },
        "setup_settings",
      );
    }

    case "BACK_TO_PLAYERS":
      return transition(state, "setup_players");

    case "SET_SETTINGS": {
      const settings = gameSettingsSchema.parse(action.settings);
      return transition({ ...state, settings }, "prepare_roles");
    }

    case "PREPARE_ROUND": {
      if (state.phase !== "prepare_roles" && state.phase !== "round_result") {
        throw new Error("Cannot prepare roles from this phase.");
      }

      const previousRound = state.rounds.at(-1);
      const roles = assignRoles(state.players, state.settings.spiesCount, previousRound?.spyPlayerIds ?? []);
      const revealOrder = createPlayerOrder(state.players, state.settings.randomizePlayerOrderEachRound);
      const voteOrder = createPlayerOrder(state.players, state.settings.randomizePlayerOrderEachRound);
      const secret = selectSecret(state.settings);
      const roundNumber = state.rounds.length + 1;

      const nextRound: ActiveRound = {
        roundNumber,
        secret,
        roles,
        revealOrder,
        revealIndex: 0,
        revealedPlayerIds: [],
        discussion: {
          durationSeconds: state.settings.discussionSeconds,
          remainingSeconds: state.settings.discussionSeconds,
          running: false,
        },
        questionOrder: revealOrder,
        questionIndex: 0,
        voteOrder,
        voteIndex: 0,
        votes: [],
        voteResult: null,
        spyGuess: null,
        winner: null,
      };

      return transition({ ...state, currentRound: nextRound }, "role_handoff");
    }

    case "CONFIRM_ROLE_HANDOFF":
      return transition(state, "role_reveal");

    case "HIDE_ROLE": {
      const round = getCurrentRound(state);
      const playerId = round.revealOrder[round.revealIndex];

      if (!playerId) {
        throw new Error("No player is waiting for role reveal.");
      }

      const revealedPlayerIds = [...round.revealedPlayerIds, playerId];
      const revealIndex = round.revealIndex + 1;
      const nextPhase = revealIndex >= round.revealOrder.length ? "discussion_ready" : "role_handoff";

      return transition(
        {
          ...state,
          currentRound: {
            ...round,
            revealIndex,
            revealedPlayerIds,
          },
          privacyCoverVisible: true,
        },
        nextPhase,
      );
    }

    case "START_DISCUSSION": {
      const round = getCurrentRound(state);
      return transition(
        {
          ...state,
          currentRound: {
            ...round,
            discussion: { ...round.discussion, running: true },
          },
        },
        "discussion",
      );
    }

    case "TICK_TIMER": {
      const round = getCurrentRound(state);

      if (state.phase !== "discussion" || !round.discussion.running) {
        return state;
      }

      const remainingSeconds = Math.max(0, round.discussion.remainingSeconds - action.seconds);
      const nextState = stamp({
        ...state,
        currentRound: {
          ...round,
          discussion: { ...round.discussion, remainingSeconds },
        },
      });

      return remainingSeconds === 0 ? transition(nextState, "vote_handoff") : nextState;
    }

    case "TOGGLE_TIMER": {
      const round = getCurrentRound(state);

      return stamp({
        ...state,
        currentRound: {
          ...round,
          discussion: { ...round.discussion, running: !round.discussion.running },
        },
      });
    }

    case "NEXT_QUESTIONER": {
      const round = getCurrentRound(state);

      return stamp({
        ...state,
        currentRound: {
          ...round,
          questionIndex: (round.questionIndex + 1) % round.questionOrder.length,
        },
      });
    }

    case "END_DISCUSSION":
      return transition(state, "vote_handoff");

    case "CONFIRM_VOTE_HANDOFF":
      return transition(state, "voting");

    case "SUBMIT_VOTE": {
      const round = getCurrentRound(state);
      const voterId = round.voteOrder[round.voteIndex];

      if (!voterId) {
        throw new Error("No voter is waiting.");
      }

      if (!state.settings.allowSelfVote && voterId === action.targetId) {
        throw new Error("Self-voting is disabled.");
      }

      if (round.votes.some((vote) => vote.voterId === voterId)) {
        throw new Error("This player has already voted.");
      }

      const votes = [...round.votes, { voterId, targetId: action.targetId }];
      const voteIndex = round.voteIndex + 1;

      if (voteIndex >= round.voteOrder.length) {
        const resolvedRound = {
          ...round,
          voteIndex,
          votes,
          voteResult: resolveVotes(votes, round.roles, state.settings.tieRule),
        };

        return transition({ ...state, currentRound: resolvedRound, privacyCoverVisible: true }, "vote_result");
      }

      return transition(
        {
          ...state,
          currentRound: {
            ...round,
            voteIndex,
            votes,
          },
          privacyCoverVisible: true,
        },
        "vote_handoff",
      );
    }

    case "CONFIRM_ACCUSATION_RESULT": {
      const round = getCurrentRound(state);

      if (!round.voteResult) {
        throw new Error("Vote result is not ready.");
      }

      if (round.voteResult.tied && state.settings.tieRule === "revote") {
        return transition(
          {
            ...state,
            currentRound: {
              ...round,
              voteIndex: 0,
              votes: [],
              voteResult: null,
            },
            privacyCoverVisible: true,
          },
          "vote_handoff",
        );
      }

      if (round.voteResult.groupIdentifiedSpy && state.settings.spyMayGuess) {
        const spyPlayerId = getSpyPlayerIds(round.roles)[0];

        return transition(
          {
            ...state,
            currentRound: {
              ...round,
              spyGuess: {
                spyPlayerId,
                submitted: false,
                guess: null,
                correct: null,
              },
            },
          },
          "spy_guess",
        );
      }

      return completeRound(
        state,
        determineRoundWinner(round.voteResult.groupIdentifiedSpy, state.settings.spyMayGuess, null),
        null,
      );
    }

    case "SUBMIT_SPY_GUESS": {
      const round = getCurrentRound(state);

      if (!round.spyGuess || round.spyGuess.submitted) {
        throw new Error("Spy guess is not available.");
      }

      const spyGuess: SpyGuessState = {
        ...round.spyGuess,
        submitted: true,
        guess: action.guess.trim(),
        correct: isSpyGuessCorrect(action.guess, round.secret.value),
      };

      return completeRound(
        { ...state, currentRound: { ...round, spyGuess } },
        determineRoundWinner(true, state.settings.spyMayGuess, spyGuess.correct),
        spyGuess,
      );
    }

    case "NEXT_ROUND":
      return state.rounds.length >= state.settings.roundsTotal
        ? transition(state, "game_result")
        : transition(state, "prepare_roles");

    case "END_GAME":
      return transition(state, "game_result");

    case "SHOW_PRIVACY_COVER":
      return stamp({ ...state, privacyCoverVisible: true });

    case "HIDE_PRIVACY_COVER":
      return stamp({ ...state, privacyCoverVisible: false });

    default:
      return state;
  }
}
