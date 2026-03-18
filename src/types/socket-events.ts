// Socket.IO event type definitions shared between client and server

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
