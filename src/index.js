import http from 'http';
import express from 'express';
import { matchRouter } from './routes/matches.routes.js';
import { attachWebSocketServer } from './web-socket/server.js';

const PORT = Number(process.env.PORT || 8000);
const HOST = process.env.HOST || '0.0.0.0';

const app = express();
const server = http.createServer(app);

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Root endpoint');
});

app.use('/matches', matchRouter);

const { broadcastMatchCreated } = attachWebSocketServer(server);

app.locals.broadcastMatchCreated = broadcastMatchCreated;

server.listen(PORT, HOST, () => {
  let baseUrl = '';

  if (HOST === '0.0.0.0') {
    baseUrl = `http://localhost:${PORT}`;
  } else {
    baseUrl = `http://${HOST}:${PORT}`;
  }

  console.log(`Server is running on: ${baseUrl}`);
  console.log(`Websocket server is running on: ${
    baseUrl.replace('http', 'ws')
  }/ws`);
});
