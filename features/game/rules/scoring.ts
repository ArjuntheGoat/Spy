import type { Player, Winner } from "../types";

export function applyRoundScore(players: Player[], winner: Winner, spyPlayerIds: string[]): Player[] {
  const spySet = new Set(spyPlayerIds);

  return players.map((player) => {
    const isSpy = spySet.has(player.id);
    const earnedPoint = winner === "spies" ? isSpy : !isSpy;

    return {
      ...player,
      score: player.score + (earnedPoint ? 1 : 0),
      timesSpy: player.timesSpy + (isSpy ? 1 : 0),
    };
  });
}

export function determineRoundWinner(
  groupIdentifiedSpy: boolean,
  spyMayGuess: boolean,
  spyGuessCorrect: boolean | null,
): Winner {
  if (!groupIdentifiedSpy) {
    return "spies";
  }

  if (spyMayGuess && spyGuessCorrect) {
    return "spies";
  }

  return "regulars";
}
