import type { Server, Socket } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents, SocketData } from "./types";
import {
  addToQueue,
  removeFromQueue,
  findMatch,
  createChatSession,
  getUserCharacterInfo,
  getPartnerSocketId,
  getActiveChatByUser,
  endChatSession,
  saveMessage,
  isUserInChat,
} from "./matchmaking";

type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;
type TypedServer = Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;

// Rate limiting: track message timestamps per user
const messageTimestamps: Map<string, number[]> = new Map();

function isRateLimited(userId: string): boolean {
  const now = Date.now();
  const timestamps = messageTimestamps.get(userId) || [];
  // Keep only last 60 seconds
  const recent = timestamps.filter((t) => now - t < 60000);
  messageTimestamps.set(userId, recent);
  return recent.length >= 30; // Max 30 messages per minute
}

export function registerChatHandlers(io: TypedServer, socket: TypedSocket) {
  const userId = socket.data.userId;

  // ─── Join Queue ────────────────────────────────────────────────
  socket.on("join_queue", async () => {
    if (isUserInChat(userId)) {
      socket.emit("error", { code: "ALREADY_IN_CHAT", message: "You are already in a chat" });
      return;
    }

    // Get character info
    const character = await getUserCharacterInfo(userId);
    if (!character) {
      socket.emit("error", { code: "NO_CHARACTER", message: "Character not found" });
      return;
    }

    addToQueue({
      userId,
      socketId: socket.id,
      characterType: character.type,
      equippedHat: character.equippedHat?.imageUrl || null,
      equippedShirt: character.equippedShirt?.imageUrl || null,
      equippedOutfit: character.equippedOutfit?.imageUrl || null,
      joinedAt: new Date(),
    });

    socket.emit("queue_joined");

    // Try to find a match
    const match = findMatch(userId);
    if (match) {
      const sessionId = await createChatSession(userId, socket.id, match.userId, match.socketId);

      // Send match info to both users
      socket.emit("matched", {
        sessionId,
        partner: {
          characterType: match.characterType,
          equippedHat: match.equippedHat,
          equippedShirt: match.equippedShirt,
          equippedOutfit: match.equippedOutfit,
        },
      });

      io.to(match.socketId).emit("matched", {
        sessionId,
        partner: {
          characterType: character.type,
          equippedHat: character.equippedHat?.imageUrl || null,
          equippedShirt: character.equippedShirt?.imageUrl || null,
          equippedOutfit: character.equippedOutfit?.imageUrl || null,
        },
      });
    }
  });

  // ─── Leave Queue ───────────────────────────────────────────────
  socket.on("leave_queue", () => {
    removeFromQueue(userId);
  });

  // ─── Send Message ──────────────────────────────────────────────
  socket.on("send_message", async (data) => {
    if (!data.content || data.content.trim().length === 0) return;
    if (data.content.length > 2000) return;

    if (isRateLimited(userId)) {
      socket.emit("error", { code: "RATE_LIMITED", message: "Slow down! Too many messages." });
      return;
    }

    // Track message timestamp
    const timestamps = messageTimestamps.get(userId) || [];
    timestamps.push(Date.now());
    messageTimestamps.set(userId, timestamps);

    const chat = getActiveChatByUser(userId);
    if (!chat) return;

    const partnerSocketId = getPartnerSocketId(userId);
    if (!partnerSocketId) return;

    // Save to DB asynchronously
    const saved = await saveMessage(chat.sessionId, userId, data.content.trim());

    const messageData = {
      id: saved?.id || crypto.randomUUID(),
      senderId: userId,
      content: data.content.trim(),
      sentAt: new Date().toISOString(),
    };

    // Send to partner
    io.to(partnerSocketId).emit("receive_message", messageData);
    // Echo back to sender
    socket.emit("receive_message", messageData);
  });

  // ─── Typing Indicators ────────────────────────────────────────
  socket.on("typing_start", () => {
    const partnerSocketId = getPartnerSocketId(userId);
    if (partnerSocketId) {
      io.to(partnerSocketId).emit("partner_typing");
    }
  });

  socket.on("typing_stop", () => {
    const partnerSocketId = getPartnerSocketId(userId);
    if (partnerSocketId) {
      io.to(partnerSocketId).emit("partner_stopped_typing");
    }
  });

  // ─── Skip Partner ─────────────────────────────────────────────
  socket.on("skip_partner", async () => {
    const partnerSocketId = await endChatSession(userId, "ENDED_BY_USER");
    if (partnerSocketId) {
      io.to(partnerSocketId).emit("partner_disconnected");
    }

    // Re-enter queue automatically
    const character = await getUserCharacterInfo(userId);
    if (character) {
      addToQueue({
        userId,
        socketId: socket.id,
        characterType: character.type,
        equippedHat: character.equippedHat?.imageUrl || null,
        equippedShirt: character.equippedShirt?.imageUrl || null,
        equippedOutfit: character.equippedOutfit?.imageUrl || null,
        joinedAt: new Date(),
      });
      socket.emit("queue_joined");

      // Try to find a new match
      const match = findMatch(userId);
      if (match) {
        const sessionId = await createChatSession(userId, socket.id, match.userId, match.socketId);
        socket.emit("matched", {
          sessionId,
          partner: {
            characterType: match.characterType,
            equippedHat: match.equippedHat,
            equippedShirt: match.equippedShirt,
            equippedOutfit: match.equippedOutfit,
          },
        });
        io.to(match.socketId).emit("matched", {
          sessionId,
          partner: {
            characterType: character.type,
            equippedHat: character.equippedHat?.imageUrl || null,
            equippedShirt: character.equippedShirt?.imageUrl || null,
            equippedOutfit: character.equippedOutfit?.imageUrl || null,
          },
        });
      }
    }
  });

  // ─── End Chat ──────────────────────────────────────────────────
  socket.on("end_chat", async () => {
    const partnerSocketId = await endChatSession(userId, "ENDED_BY_USER");
    if (partnerSocketId) {
      io.to(partnerSocketId).emit("partner_disconnected");
    }
  });

  // ─── Disconnect ────────────────────────────────────────────────
  socket.on("disconnect", async () => {
    removeFromQueue(userId);
    const partnerSocketId = await endChatSession(userId, "ENDED_BY_SYSTEM");
    if (partnerSocketId) {
      io.to(partnerSocketId).emit("partner_disconnected");
    }
    messageTimestamps.delete(userId);
  });
}
