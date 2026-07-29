import type { RoleAssignment, TieRule, Vote, VoteResult } from "../types";
import { getSpyPlayerIds } from "./roles";

export function countVotes(votes: Vote[]): Map<string, number> {
  return votes.reduce<Map<string, number>>((counts, vote) => {
    counts.set(vote.targetId, (counts.get(vote.targetId) ?? 0) + 1);
    return counts;
  }, new Map());
}

export function resolveVotes(votes: Vote[], roles: RoleAssignment[], tieRule: TieRule): VoteResult {
  if (votes.length === 0) {
    return {
      topVotedPlayerIds: [],
      accusedPlayerId: null,
      tied: false,
      groupIdentifiedSpy: false,
    };
  }

  const counts = countVotes(votes);
  const highestCount = Math.max(...counts.values());
  const topVotedPlayerIds = [...counts.entries()]
    .filter(([, count]) => count === highestCount)
    .map(([playerId]) => playerId);
  const tied = topVotedPlayerIds.length > 1;
  const accusedPlayerId = tied ? null : topVotedPlayerIds[0];
  const spyIds = new Set(getSpyPlayerIds(roles));

  return {
    topVotedPlayerIds,
    accusedPlayerId,
    tied,
    groupIdentifiedSpy:
      tied && tieRule === "revote" ? false : Boolean(accusedPlayerId && spyIds.has(accusedPlayerId)),
  };
}
