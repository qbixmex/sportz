import type { Request, Response } from 'express';
import { desc } from 'drizzle-orm';
import { db } from '../db/db.js';
import { matches } from '../db/schema.js';
import { getMatchStatus } from '../utils/match.status.js';
import { createMatchSchema, listMatchesQuerySchema } from '../validation-schemas/matches.schema.js';

const MAX_LIMIT = 100;

export class MatchesController {
  static async list(request: Request, response: Response): Promise<void> {
    const parsed = listMatchesQuerySchema.safeParse(request.query);

    if (!parsed.success) {
      response.status(400).json({
        error: 'Invalid query',
        details: parsed.error.issues,
      });
      return;
    }

    const limit = Math.min(parsed.data.limit ?? 50, MAX_LIMIT);

    try {
      const data = await db
        .select()
        .from(matches)
        .orderBy(desc(matches.createdAt))
        .limit(limit);

      response.status(200).json({ data });
    } catch (error) {
      response.status(500).json({
        error: 'Failed to fetch matches',
        details: error instanceof Error ? error.message : String(error),
      });
    }
  }

  static async create(request: Request, response: Response): Promise<void> {
    const parsed = createMatchSchema.safeParse(request.body);

    if (!parsed.success) {
      response.status(400).json({
        error: 'Invalid payload',
        details: parsed.error.issues,
      });
      return;
    }

    const matchToSave = parsed.data;

    try {
      const [event] = await db
        .insert(matches)
        .values({
          sport: matchToSave.sport,
          homeTeam: matchToSave.homeTeam,
          awayTeam: matchToSave.awayTeam,
          startTime: new Date(matchToSave.startTime),
          endTime: new Date(matchToSave.endTime),
          homeScore: matchToSave.homeScore ?? 0,
          awayScore: matchToSave.awayScore ?? 0,
          status: getMatchStatus(
            matchToSave.startTime,
            matchToSave.endTime,
          ) ?? 'scheduled',
        })
        .returning();

      if (response.app.locals.broadcastMatchCreated) {
        response.app.locals.broadcastMatchCreated(event);
      }

      response.status(201).json({ data: event });
    } catch (error) {
      response.status(500).json({
        error: 'Failed to create match',
        details: error instanceof Error ? error.message : String(error),
      });
    }
  }
}
