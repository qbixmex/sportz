import { sql } from 'drizzle-orm';
import { db, pool } from './db.js';
import { matches } from './schema.js';

try {
  await db.insert(matches).values({
    sport: 'Soccer',
    homeTeam: 'Manchester United',
    awayTeam: 'Liverpool',
    startTime: new Date('2027-01-01T20:00:00Z'),
    endTime: new Date('2026-01-01T20:00:00Z'),
  });
  const rows = await db.select().from(matches);
  console.log('Matches:', rows);

  const version = await db.execute(sql`SELECT version()`);
  console.log('Postgres version:', version.rows[0].version);
} finally {
  await pool.end();
}
