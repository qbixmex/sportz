import { z } from 'zod';

export const MATCH_STATUS = {
  SCHEDULED: 'scheduled',
  LIVE: 'live',
  FINISHED: 'finished',
} as const;

export const listMatchesQuerySchema = z.object({
  limit: z.coerce
    .number()
    .int()
    .positive()
    .max(100)
    .optional(),
});

export const matchIdParamSchema = z.object({
  id: z.coerce
    .number()
    .int()
    .positive(),
});

export const createMatchSchema = z.object({
  sport: z
    .string('Sport must be a valid string')
    .min(1, 'Sport is required'),
  homeTeam: z
    .string('Home team must be a valid string')
    .min(1, 'Home team is required'),
  awayTeam: z
    .string('Away team must be a valid string')
    .min(1, 'Away team is required'),
  startTime: z.iso.datetime('Start time must be a valid datetime'),
  endTime: z.iso.datetime('End time must be a valid datetime'),
  homeScore: z.coerce
    .number('Home score must be a valid number')
    .int('Home score must be an integer value')
    .nonnegative('Home scorer cannot be a negative number')
    .optional(),
  awayScore: z.coerce
    .number('Away score must be a valid number')
    .int('Away score must be an integer value')
    .nonnegative('Away score cannot be a negative number')
    .optional(),
}).superRefine((data, context) => {
  const start = new Date(data.startTime);
  const end = new Date(data.endTime);
  if (end <= start) {
    context.addIssue({
      code: 'custom',
      message: 'endTime must be chronologically after startTime',
      path: ['endTime'],
    });
  }
});

export const updateScoreSchema = z.object({
  homeScore: z.coerce
    .number('Home score must be a valid number')
    .int('Home score must be an integer value')
    .nonnegative('Home score cannot be a negative number'),
  awayScore: z.coerce
    .number('Away score must be a valid number')
    .int('Away score must be an integer value')
    .nonnegative('Away score cannot be a negative number'),
});
