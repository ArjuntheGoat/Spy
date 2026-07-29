export type GamePhase =
  | "home"
  | "setup_players"
  | "setup_settings"
  | "prepare_roles"
  | "role_handoff"
  | "role_reveal"
  | "discussion_ready"
  | "discussion"
  | "vote_handoff"
  | "voting"
  | "vote_result"
  | "spy_guess"
  | "round_result"
  | "game_result";

export type SecretType = "locations" | "words";
export type Winner = "regulars" | "spies";
export type Role = "regular" | "spy";
export type TieRule = "spy_wins" | "revote";

export type Player = {
  id: string;
  name: string;
  order: number;
  active: boolean;
  timesSpy: number;
  score: number;
};

export type GameSettings = {
  secretType: SecretType;
  categoryId: string;
  customSecrets: string[];
  discussionSeconds: number;
  spyMayGuess: boolean;
  anonymousVoting: boolean;
  roundsTotal: number;
  randomizePlayerOrderEachRound: boolean;
  allowSelfVote: boolean;
  tieRule: TieRule;
  spiesCount: number;
};

export type Secret = {
  id: string;
  type: SecretType;
  categoryId: string;
  value: string;
};

export type RoleAssignment = {
  playerId: string;
  role: Role;
};

export type TimerState = {
  durationSeconds: number;
  remainingSeconds: number;
  running: boolean;
};

export type Vote = {
  voterId: string;
  targetId: string;
};

export type VoteResult = {
  topVotedPlayerIds: string[];
  accusedPlayerId: string | null;
  tied: boolean;
  groupIdentifiedSpy: boolean;
};

export type SpyGuessState = {
  spyPlayerId: string;
  submitted: boolean;
  guess: string | null;
  correct: boolean | null;
};

export type ActiveRound = {
  roundNumber: number;
  secret: Secret;
  roles: RoleAssignment[];
  revealOrder: string[];
  revealIndex: number;
  revealedPlayerIds: string[];
  discussion: TimerState;
  questionOrder: string[];
  questionIndex: number;
  voteOrder: string[];
  voteIndex: number;
  votes: Vote[];
  voteResult: VoteResult | null;
  spyGuess: SpyGuessState | null;
  winner: Winner | null;
};

export type RoundSummary = {
  roundNumber: number;
  secret: Secret;
  spyPlayerIds: string[];
  votes: Vote[];
  voteResult: VoteResult;
  spyGuess: SpyGuessState | null;
  winner: Winner;
};

export type ScoreState = {
  regularWins: number;
  spyWins: number;
};

export type GameState = {
  id: string;
  phase: GamePhase;
  players: Player[];
  settings: GameSettings;
  rounds: RoundSummary[];
  currentRound: ActiveRound | null;
  scores: ScoreState;
  privacyCoverVisible: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PlayerSetupInput = {
  names: string[];
};

export type GameAction =
  | { type: "RESET_GAME" }
  | { type: "START_NEW_GAME" }
  | { type: "PLAY_AGAIN" }
  | { type: "RESTORE_GAME"; state: GameState }
  | { type: "SET_PLAYERS"; names: string[] }
  | { type: "BACK_TO_PLAYERS" }
  | { type: "SET_SETTINGS"; settings: GameSettings }
  | { type: "PREPARE_ROUND" }
  | { type: "CONFIRM_ROLE_HANDOFF" }
  | { type: "HIDE_ROLE" }
  | { type: "START_DISCUSSION" }
  | { type: "TICK_TIMER"; seconds: number }
  | { type: "TOGGLE_TIMER" }
  | { type: "NEXT_QUESTIONER" }
  | { type: "END_DISCUSSION" }
  | { type: "CONFIRM_VOTE_HANDOFF" }
  | { type: "SUBMIT_VOTE"; targetId: string }
  | { type: "CONFIRM_ACCUSATION_RESULT" }
  | { type: "SUBMIT_SPY_GUESS"; guess: string }
  | { type: "NEXT_ROUND" }
  | { type: "END_GAME" }
  | { type: "SHOW_PRIVACY_COVER" }
  | { type: "HIDE_PRIVACY_COVER" };
