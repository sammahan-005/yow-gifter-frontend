"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { ChatMessage } from "@/types";
import MessageBubble from "./MessageBubble";
import SystemMessage from "./SystemMessage";
import DateSeparator from "./DateSeparator";
import MessageInput from "./MessageInput";

interface ChatWindowProps {
  header: ReactNode;
  banner?: ReactNode;
  pinned?: ReactNode;
  messages: ChatMessage[];
  currentUserId: string;
  newMessage: string;
  onChangeMessage: (val: string) => void;
  onSendMessage: (e: React.FormEvent) => void;
  dateLabel?: string;
  isClosed?: boolean;
}

export default function ChatWindow({
  header,
  banner,
  pinned,
  messages,
  currentUserId,
  newMessage,
  onChangeMessage,
  onSendMessage,
  dateLabel = "Aujourd'hui",
  isClosed = false,
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  return (
    <div className="flex flex-col flex-1 h-full min-h-0">
      {header}
      {banner}

      <div
        className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 py-4 bg-[#FAFAFA] dark:bg-[#0B0E0D] custom-scrollbar"
      >
        <DateSeparator label={dateLabel} />

        {messages.map((msg, index) => {
          if (msg.isSystem) {
            return <SystemMessage key={msg.id} text={msg.text} />;
          }

          const previous = messages[index - 1];
          const isFirstOfGroup =
            !previous || previous.isSystem || previous.senderId !== msg.senderId;

          return (
            <MessageBubble
              key={msg.id}
              text={msg.text}
              timestamp={msg.timestamp}
              isMe={msg.senderId === currentUserId}
              isFirstOfGroup={!!isFirstOfGroup}
              isRead={msg.isRead}
              isDelivered={msg.isDelivered}
            />
          );
        })}

        <div ref={bottomRef} />
      </div>

      {!isClosed && pinned}

      {isClosed ? (
        <div className="px-4 py-3.5 border-t border-[#E5E7E6] dark:border-[#262F2B] bg-[#FFFFFF] dark:bg-[#141917] text-center text-xs text-[#5A615E] dark:text-[#A1ABA6]">
          Cet objet a été donné. La conversation est clôturée.
        </div>
      ) : (
        <MessageInput
          value={newMessage}
          onChange={onChangeMessage}
          onSubmit={onSendMessage}
          placeholder="Écrire un message"
        />
      )}
    </div>
  );
}