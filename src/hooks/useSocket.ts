"use client";

import { useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useChatStore } from "@/stores/useChatStore";
import type { ServerToClientEvents, ClientToServerEvents } from "@/types/socket-events";

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export function useSocket(userId: string | undefined) {
  const socketRef = useRef<TypedSocket | null>(null);
  const { setStatus, setMatched, addMessage, setPartnerTyping, reset } = useChatStore();

  const connect = useCallback(async () => {
    if (socketRef.current?.connected || !userId) return;

    // Get auth token
    const res = await fetch("/api/chat/token");
    if (!res.ok) return;
    const { token } = await res.json();

    const socket: TypedSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001", {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
    });

    socket.on("connect", () => {
      console.log("Socket connected");
    });

    socket.on("queue_joined", () => {
      setStatus("queuing");
    });

    socket.on("matched", (data) => {
      setMatched(data.sessionId, data.partner);
    });

    socket.on("receive_message", (data) => {
      addMessage({
        id: data.id,
        senderId: data.senderId,
        content: data.content,
        sentAt: data.sentAt,
        isOwn: data.senderId === userId,
      });
    });

    socket.on("partner_typing", () => {
      setPartnerTyping(true);
    });

    socket.on("partner_stopped_typing", () => {
      setPartnerTyping(false);
    });

    socket.on("partner_disconnected", () => {
      setStatus("idle");
      setPartnerTyping(false);
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });

    socketRef.current = socket;
  }, [userId, setStatus, setMatched, addMessage, setPartnerTyping]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    reset();
  }, [reset]);

  const joinQueue = useCallback(() => {
    socketRef.current?.emit("join_queue");
  }, []);

  const leaveQueue = useCallback(() => {
    socketRef.current?.emit("leave_queue");
    setStatus("idle");
  }, [setStatus]);

  const sendMessage = useCallback((content: string) => {
    socketRef.current?.emit("send_message", { content });
  }, []);

  const startTyping = useCallback(() => {
    socketRef.current?.emit("typing_start");
  }, []);

  const stopTyping = useCallback(() => {
    socketRef.current?.emit("typing_stop");
  }, []);

  const skipPartner = useCallback(() => {
    socketRef.current?.emit("skip_partner");
    setStatus("queuing");
    setPartnerTyping(false);
  }, [setStatus, setPartnerTyping]);

  const endChat = useCallback(() => {
    socketRef.current?.emit("end_chat");
    reset();
  }, [reset]);

  useEffect(() => {
    connect();
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    joinQueue,
    leaveQueue,
    sendMessage,
    startTyping,
    stopTyping,
    skipPartner,
    endChat,
    isConnected: !!socketRef.current?.connected,
  };
}
