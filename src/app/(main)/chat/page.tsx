"use client";

import { useSession } from "next-auth/react";
import { useChatStore } from "@/stores/useChatStore";
import { useSocket } from "@/hooks/useSocket";
import { MatchingQueue } from "@/components/chat/MatchingQueue";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { ChatInput } from "@/components/chat/ChatInput";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

export default function ChatPage() {
  const { data: session, status: sessionStatus } = useSession();
  const { status, partner, messages, isPartnerTyping } = useChatStore();
  const {
    joinQueue,
    leaveQueue,
    sendMessage,
    startTyping,
    stopTyping,
    skipPartner,
    endChat,
  } = useSocket(session?.user?.id);

  if (sessionStatus === "loading") {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  // Idle state - show start button
  if (status === "idle") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-6 px-4">
        <div className="text-8xl animate-float">💬</div>
        <div className="text-center">
          <h1 className="font-hand text-5xl font-bold mb-2">Ready to Chat?</h1>
          <p className="text-[#888] max-w-md">
            Get matched with a random stranger for an anonymous chat.
            Be kind, have fun!
          </p>
        </div>
        <Button size="lg" onClick={joinQueue} className="px-12">
          🐾 Find a PawPal
        </Button>
      </div>
    );
  }

  // Queuing state
  if (status === "queuing") {
    return <MatchingQueue onCancel={leaveQueue} />;
  }

  // Chatting state
  if ((status === "matched" || status === "chatting") && partner) {
    return (
      <div className="flex flex-col h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)] max-w-3xl mx-auto sketch-border overflow-hidden !rounded-none md:!rounded-2xl md:my-4 md:h-[calc(100vh-6rem)]">
        <ChatHeader partner={partner} onSkip={skipPartner} onEnd={endChat} />
        <ChatWindow messages={messages} isPartnerTyping={isPartnerTyping} />
        <ChatInput
          onSend={sendMessage}
          onTypingStart={startTyping}
          onTypingStop={stopTyping}
        />
      </div>
    );
  }

  return null;
}
