import { pgTable, pgEnum, uuid, varchar, text, jsonb, integer, timestamp } from 'drizzle-orm/pg-core';

export const matchStatusEnum = pgEnum('match_status', ['scheduled', 'live', 'finished']);

export const matches = pgTable('matches', {
  id: uuid('id').primaryKey().defaultRandom(),
  sport: varchar('sport').notNull(),
  homeTeam: varchar('home_team').notNull(),
  awayTeam: varchar('away_team').notNull(),
  status: matchStatusEnum('status').notNull().default('scheduled'),
  startTime: timestamp('start_time'),
  endTime: timestamp('end_time'),
  homeScore: integer('home_score').notNull().default(0),
  awayScore: integer('away_score').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const commentary = pgTable('commentary', {
  id: uuid('id').primaryKey().defaultRandom(),
  matchId: uuid('match_id').notNull().references(() => matches.id),
  minute: integer('minute'),
  sequence: integer('sequence'),
  period: varchar('period'),
  event_type: varchar('event_type'),
  actor: varchar('actor'),
  team: varchar('team'),
  message: text('message').notNull(),
  metaData: jsonb('metadata'),
  tags: varchar('tags').array(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export type Match = typeof matches.$inferSelect;