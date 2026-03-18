import { createServer } from "http";
import { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents, SocketData } from "./types";
import { authMiddleware } from "./authMiddleware";
import { registerChatHandlers } from "./chatHandler";

const PORT = parseInt(process.env.PORT || "3001", 10);
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";

const httpServer = createServer((req, res) => {
  // Health check endpoint
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", timestamp: new Date().toISOString() }));
    return;
  }
  res.writeHead(404);
  res.end();
});

const io = new Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>(httpServer, {
  cors: {
    origin: CORS_ORIGIN,
    credentials: true,
  },
  transports: ["websocket", "polling"],
});

// Auth middleware
io.use(authMiddleware);

// Connection handler
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.data.userId} (${socket.id})`);
  registerChatHandlers(io, socket);
});

httpServer.listen(PORT, () => {
  console.log(`PawPals Socket.IO server running on port ${PORT}`);
  console.log(`CORS origin: ${CORS_ORIGIN}`);
});
