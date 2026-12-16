import type { Match, MatchStatus } from '../types/match.js';
import { MATCH_STATUS } from '../validation-schemas/matches.schema.js';

/**
 * Determines the current match status from its start and end times.
 *
 * @param startTime - The match start time.
 * @param endTime - The match end time.
 * @param now - The reference time used to calculate the status. Defaults to the current date and time.
 * @example
 * ```ts
 * const status = getMatchStatus(
 *   '2026-12-16T14:00:00.000Z',
 *   '2026-12-16T16:00:00.000Z',
 *   new Date('2026-12-16T15:00:00.000Z'),
 * );
 * // 'live'
 * ```
 * @returns The corresponding status (`scheduled`, `live`, or `finished`), or `null`
 * if the times are missing or invalid.
 */
export function getMatchStatus(
  startTime: string | Date | number | null,
  endTime: string | Date | number | null,
  now = new Date(),
): MatchStatus | null {
  if (startTime === null || endTime === null) return null;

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
 * Synchronizes a match status and persists the change when necessary.
 *
 * @param match - The match whose status should be synchronized.
 * @param updateStatus - Asynchronous function that persists the new status.
 * @example
 * ```ts
 * const status = await syncMatchStatus(match, async (nextStatus) => {
 *   await updateMatchStatus(match.id, nextStatus);
 * });
 * ```
 * @returns The match status after synchronization.
 */
export async function syncMatchStatus(
  match: Match,
  updateStatus: (status: MatchStatus) => Promise<void>,
): Promise<MatchStatus> {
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