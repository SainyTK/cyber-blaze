import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { DEFAULT_SERVER_PORT, WEBSOCKET_PATH } from '@shared/constants';
import { WebSocketServer } from 'ws';
import { serveStatic } from './http';
import { startFixedLoop } from './loop';
import { Connection, RoomRegistry, SessionDirectory } from './rooms';

const port = Number(process.env.CYBER_BLAZE_PORT ?? process.env.PORT ?? DEFAULT_SERVER_PORT);
const lagMs = Number(process.env.CYBER_BLAZE_LAG_MS ?? 0);
const clientRoot = fileURLToPath(new URL('../client', import.meta.url));

const registry = new RoomRegistry();
const sessions = new SessionDirectory();

const server = createServer((request, response) => {
  if (request.url === '/api/health') {
    response
      .writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      .end(JSON.stringify({ ok: true, rooms: registry.size }));
    return;
  }
  serveStatic(clientRoot, request, response).catch(() => {
    response.writeHead(500).end();
  });
});

const sockets = new WebSocketServer({ server, path: WEBSOCKET_PATH, perMessageDeflate: false });
sockets.on('connection', (socket) => {
  new Connection(socket, registry, sessions, lagMs);
});

startFixedLoop(() => registry.tick());

server.listen(port, () => {
  console.info(`CYBER BLAZE server listening on http://localhost:${port} (lag ${lagMs} ms)`);
});
