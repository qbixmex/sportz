import { MATCH_STATUS } from '../validation-schemas/matches.schema.js';

/**
 * Gets the status of a match based on its start and end times.
 * 
 * @param { string } startTime The game start time
 * @param { string } endTime The game end time
 * @param { Date } now The current time
 * @returns { string|null } The match status or null.
 */
export function getMatchStatus(startTime, endTime, now = new Date()) {
  const start = new Date(startTime);
  const end = new Date(endTime);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }

  if (now < start) {
    return MATCH_STATUS.SCHEDULED;
  }

  if (now > end) {
    return MATCH_STATUS.FINISHED;
  }

  return MATCH_STATUS.LIVE;
}

/**
 * Syncs the match status based on its start and end times.
 * 
 * @param {import('../types/match').Match} match The match object
 * @param {any} updateStatus The function to update the match status
 */
export async function syncMatchStatus(match, updateStatus) {
  const nextStatus = getMatchStatus(match.startTime, match.endTime);

  if (!nextStatus) {
    return match.status;
  }

  if (match.status !== nextStatus) {
    await updateStatus(nextStatus);
    match.status = nextStatus;
  }

  return match.status;
}