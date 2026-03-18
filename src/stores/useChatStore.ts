import { create } from "zustand";
import type { ChatMessage, PartnerInfo } from "@/types";

type ChatStatus = "idle" | "queuing" | "matched" | "chatting";

interface ChatState {
  status: ChatStatus;
  sessionId: string | null;
  partner: PartnerInfo | null;
  messages: ChatMessage[];
  isPartnerTyping: boolean;

  setStatus: (status: ChatStatus) => void;
  setMatched: (sessionId: string, partner: PartnerInfo) => void;
  addMessage: (message: ChatMessage) => void;
  setPartnerTyping: (typing: boolean) => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  status: "idle",
  sessionId: null,
  partner: null,
  messages: [],
  isPartnerTyping: false,

  setStatus: (status) => set({ status }),
  setMatched: (sessionId, partner) =>
    set({ status: "chatting", sessionId, partner, messages: [], isPartnerTyping: false }),
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setPartnerTyping: (typing) => set({ isPartnerTyping: typing }),
  reset: () =>
    set({
      status: "idle",
      sessionId: null,
      partner: null,
      messages: [],
      isPartnerTyping: false,
    }),
}));
