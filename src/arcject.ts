import { Request, Response, NextFunction, RequestHandler } from 'express';
import arcjet, { shield, detectBot, slidingWindow } from "@arcjet/node";

const arcjetKey = process.env.ARCJET_KEY;
const arcjetMode = process.env.ARCJET_MODE === 'DRY_RUN'
  ? 'DRY_RUN'
  : 'LIVE';

if (!arcjetKey) {
  throw new Error('ARCJET KEY environment variable is missing !');
}

export const httpArcjet = arcjet({
  key: arcjetKey,
  rules: [
    shield({ mode: arcjetMode }),
    detectBot({
      mode: arcjetMode,
      allow: [
        'CATEGORY:SEARCH_ENGINE',
        'CATEGORY:PREVIEW',
      ]
    }),
    slidingWindow({
      mode: arcjetMode,
      interval: '10s',
      max: 50,
    }),
  ],
});

export const wsArcjet = arcjet({
  key: arcjetKey,
  rules: [
    shield({ mode: arcjetMode }),
    detectBot({
      mode: arcjetMode,
      allow: [
        'CATEGORY:SEARCH_ENGINE',
        'CATEGORY:PREVIEW',
      ]
    }),
    slidingWindow({
      mode: arcjetMode,
      interval: '2s',
      max: 5,
    }),
  ],
});


/**
 * Security middleware that protects routes by validating requests against Arcjet rules.
 *
 * @example
 * ```ts
 * app.use(securityMiddleware());
 * ```
 * @returns An asynchronous function acting as an Express middleware that:
 * - Returns a Response object with an error message if the request is blocked:
 *   - 429 (Too Many Requests): Rate limit exceeded.
 *   - 403 (Forbidden): Request denied due to security policy or bot detection.
 *   - 503 (Service Unavailable): An internal error occurred during security validation.
 * - Calls `next()` if the request is permitted.
 */
export function securityMiddleware(): (
  request: Request,
  response: Response,
  next: NextFunction
) => Promise<Response<{ error: string }> | void> {
  return async (request: Request, response: Response, next: NextFunction) => {
    try {
      const decision = await httpArcjet.protect(request);

      if (decision.isDenied()) {
        if (decision.reason.isRateLimit()) {
          return response.status(429).json({
            error: 'Too many requests',
          });
        }

        return response.status(403).json({
          error: 'Forbidden',
        });
      }
    } catch (error) {
      console.error('Arcjet middleware error', error);
      response.status(503).json({
        error: 'Service Unavailable',
      });
    }

    return next();
  };
}