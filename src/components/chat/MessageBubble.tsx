"use client";

import type { ChatMessage } from "@/types";

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isOwn = message.isOwn;
  const time = new Date(message.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-2`}>
      <div
        className={`max-w-[75%] px-4 py-2.5 ${
          isOwn
            ? "speech-bubble-own"
            : "speech-bubble"
        }`}
      >
        <p className={`text-sm break-words whitespace-pre-wrap ${isOwn ? "text-white" : "text-[#2D2D2D]"}`}>{message.content}</p>
        <p className={`text-[10px] mt-1 ${isOwn ? "text-amber-200" : "text-[#999]"}`}>
          {time}
        </p>
      </div>
    </div>
  );
}
