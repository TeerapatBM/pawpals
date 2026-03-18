import { PrismaClient } from "@prisma/client";
import type { QueueEntry, ActiveChat } from "./types";

const prisma = new PrismaClient();

// In-memory queue for matchmaking
const queue: Map<string, QueueEntry> = new Map();
// Active chat sessions: sessionId -> ActiveChat
const activeChats: Map<string, ActiveChat> = new Map();
// Map userId -> sessionId for quick lookup
const userToChat: Map<string, string> = new Map();

export async function getUserCharacterInfo(userId: string) {
  const character = await prisma.character.findUnique({
    where: { userId },
    include: { equippedHat: true, equippedShirt: true, equippedOutfit: true },
  });
  return character;
}

export function addToQueue(entry: QueueEntry): void {
  // Remove from queue if already in it
  queue.delete(entry.userId);
  queue.set(entry.userId, entry);
}

export function removeFromQueue(userId: string): void {
  queue.delete(userId);
}

export function getQueueSize(): number {
  return queue.size;
}

export function findMatch(userId: string): QueueEntry | null {
  for (const [queueUserId, entry] of queue) {
    if (queueUserId !== userId) {
      return entry;
    }
  }
  return null;
}

export async function createChatSession(
  userId1: string,
  socketId1: string,
  userId2: string,
  socketId2: string
): Promise<string> {
  // Remove both from queue
  queue.delete(userId1);
  queue.delete(userId2);

  // Create session in database
  const session = await prisma.chatSession.create({
    data: {
      participants: {
        createMany: {
          data: [{ userId: userId1 }, { userId: userId2 }],
        },
      },
    },
  });

  // Track active chat
  const chat: ActiveChat = {
    sessionId: session.id,
    participants: [userId1, userId2],
    socketIds: [socketId1, socketId2],
  };
  activeChats.set(session.id, chat);
  userToChat.set(userId1, session.id);
  userToChat.set(userId2, session.id);

  return session.id;
}

export function getActiveChatByUser(userId: string): ActiveChat | null {
  const sessionId = userToChat.get(userId);
  if (!sessionId) return null;
  return activeChats.get(sessionId) || null;
}

export function getPartnerSocketId(userId: string): string | null {
  const chat = getActiveChatByUser(userId);
  if (!chat) return null;

  const idx = chat.participants.indexOf(userId);
  if (idx === -1) return null;
  return chat.socketIds[idx === 0 ? 1 : 0];
}

export async function endChatSession(userId: string, reason: "ENDED_BY_USER" | "ENDED_BY_PARTNER" | "ENDED_BY_SYSTEM"): Promise<string | null> {
  const sessionId = userToChat.get(userId);
  if (!sessionId) return null;

  const chat = activeChats.get(sessionId);
  if (!chat) return null;

  // Update database
  await prisma.chatSession.update({
    where: { id: sessionId },
    data: { status: reason, endedAt: new Date() },
  }).catch(() => {}); // Non-critical

  // Clean up
  for (const participantId of chat.participants) {
    userToChat.delete(participantId);
  }
  activeChats.delete(sessionId);

  // Return partner's socketId
  const idx = chat.participants.indexOf(userId);
  return chat.socketIds[idx === 0 ? 1 : 0];
}

export async function saveMessage(sessionId: string, senderUserId: string, content: string) {
  try {
    return await prisma.chatMessage.create({
      data: { chatSessionId: sessionId, senderUserId, content },
    });
  } catch (error) {
    console.error("Failed to save message:", error);
    return null;
  }
}

export function isUserInQueue(userId: string): boolean {
  return queue.has(userId);
}

export function isUserInChat(userId: string): boolean {
  return userToChat.has(userId);
}
