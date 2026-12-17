import { WebSocket, WebSocketServer } from "ws";
import type { Server as HttpServer } from 'node:http';
import type { Match } from '../types/match.js';
import { wsArcjet } from "../arcject.js";

/**
 * Sends a JSON payload to an open WebSocket.
 *
 * Serializes the payload and sends it only when the socket is ready to transmit.
 *
 * @param socket - WebSocket connection that will receive the payload.
 * @param payload - Value to serialize as JSON.
 * @example
 * ```ts
 * sendJson(socket, { type: 'welcome' });
 * ```
 */
export function sendJson(socket: WebSocket, payload: unknown): void {
  if (socket.readyState !== WebSocket.OPEN) return;
  socket.send(JSON.stringify(payload));
}

/**
 * Broadcasts a JSON payload to all open WebSocket clients.
 *
 * Clients that are not ready to transmit are skipped.
 *
 * @param wss - WebSocket server whose clients will receive the payload.
 * @param payload - Value to serialize as JSON.
 * @example
 * ```ts
 * broadcast(wss, { type: 'match_updated', data: match });
 * ```
 */
export function broadcast(wss: WebSocketServer, payload: unknown): void {
  for (const client of wss.clients) {
    if (client.readyState !== WebSocket.OPEN) continue;
    client.send(JSON.stringify(payload));
  }
}

/**
 * Attaches a WebSocket server to an HTTP server.
 *
 * Listens for connections on `/ws`, sends a welcome message, and removes
 * clients that fail the heartbeat check.
 *
 * @param server - HTTP server that will host the WebSocket endpoint.
 * @returns A function for broadcasting newly created matches.
 * @example
 * ```ts
 * const { broadcastMatchCreated } = attachWebSocketServer(server);
 * broadcastMatchCreated(match);
 * ```
 */
export function attachWebSocketServer(server: HttpServer): {
  broadcastMatchCreated: (match: Match) => void;
} {
  const wss = new WebSocketServer({
    server,
    path: '/ws',
    maxPayload: 1024 * 1024, // 1mb
  });
  const aliveSockets = new WeakSet<WebSocket>();

  wss.on('connection', async (socket, request) => {
    if (wsArcjet) {
      try {
        const decision = await wsArcjet.protect(request);
        if (decision.isDenied()) {
          const code = decision.reason.isRateLimit()
            ? 1013 // Try again later
            : 1008; // Policy Violation
          const reason = decision.reason.isRateLimit()
            ? 'Rate limit exceeded'
            : 'Access denied';
          socket.close(code, reason);
          return;
        }
      } catch (error) {
        console.error('=========== ERROR ===========');
        console.error('WS connection error');
        if (error instanceof Error) {
          console.error(`Name: ${error.name}`);
          console.error(`Cause: ${error.cause}`);
          console.error(`Message: ${error.message}`);
        }
        console.error('=============================');
        socket.close(
          1011, // General Error
          'Server security error',
        );
        return;
      }
    }
    aliveSockets.add(socket);
    socket.on('pong', () => aliveSockets.add(socket));
    sendJson(socket, { type: 'welcome' });
    socket.on('error', console.error);
  });

  const interval = setInterval(() => {
    for (const ws of wss.clients) {
      if (!aliveSockets.has(ws)) {
        ws.terminate();
        continue;
      }

      aliveSockets.delete(ws);
      ws.ping();
    }
  }, 30_000);

  wss.on('close', () => clearInterval(interval));

  /**
   * Broadcasts a newly created match to every connected client.
   *
   * @param match - Match record to include in the event payload.
   * @example
   * ```ts
   * broadcastMatchCreated(match);
   * ```
   */
  function broadcastMatchCreated(match: Match): void {
    broadcast(wss, { type: 'match_created', data: match });
  }

  return { broadcastMatchCreated };
}
