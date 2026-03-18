export interface ServerToClientEvents {
  queue_joined: () => void;
  queue_position: (data: { position: number }) => void;
  matched: (data: {
    sessionId: string;
    partner: {
      characterType: "DOG" | "CAT";
      equippedHat: string | null;
      equippedShirt: string | null;
      equippedOutfit: string | null;
    };
  }) => void;
  receive_message: (data: {
    id: string;
    senderId: string;
    content: string;
    sentAt: string;
  }) => void;
  partner_typing: () => void;
  partner_stopped_typing: () => void;
  partner_disconnected: () => void;
  error: (data: { code: string; message: string }) => void;
}

export interface ClientToServerEvents {
  join_queue: () => void;
  leave_queue: () => void;
  send_message: (data: { content: string }) => void;
  typing_start: () => void;
  typing_stop: () => void;
  skip_partner: () => void;
  end_chat: () => void;
}

export interface SocketData {
  userId: string;
  username: string;
}

export interface QueueEntry {
  userId: string;
  socketId: string;
  characterType: "DOG" | "CAT";
  equippedHat: string | null;
  equippedShirt: string | null;
  equippedOutfit: string | null;
  joinedAt: Date;
}

export interface ActiveChat {
  sessionId: string;
  participants: [string, string]; // [userId1, userId2]
  socketIds: [string, string];
}
