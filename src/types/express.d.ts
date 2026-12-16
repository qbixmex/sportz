import type { Match } from '../db/schema.js';

declare global {
  namespace Express {
    interface Locals {
      broadcastMatchCreated?: (match: Match) => void;
    }
  }
}

export {};
