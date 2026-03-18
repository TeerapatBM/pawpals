"use client";

import { useRef, useEffect } from "react";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import type { ChatMessage } from "@/types";

interface ChatWindowProps {
  messages: ChatMessage[];
  isPartnerTyping: boolean;
}

export function ChatWindow({ messages, isPartnerTyping }: ChatWindowProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isPartnerTyping]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 notebook-bg">
      {messages.length === 0 && !isPartnerTyping && (
        <div className="flex items-center justify-center h-full">
          <p className="text-[#999] text-center font-hand text-xl">
            You&apos;re connected! Say hello 👋
          </p>
        </div>
      )}

      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}

      {isPartnerTyping && <TypingIndicator />}

      <div ref={endRef} />
    </div>
  );
}
