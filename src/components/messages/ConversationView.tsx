"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { formatNow, getParticipants } from "@/lib/chat";
import type { ChatMessage, Conversation } from "@/types";
import type { AppointmentItem } from "@/services/appointment.service";
import AppointmentBar from "./AppointmentBar";
import ChatHeader from "./ChatHeader";
import ChatWindow from "./ChatWindow";
import DonationBanner from "./DonationBanner";

interface ConversationViewProps {
  conversation: Conversation;
  appointment: AppointmentItem | null;
  currentUserId: string;
  onBack: () => void;
  onAddMessage: (msg: ChatMessage) => void;
  onSaveAppointment: (
    scheduledAtIso: string,
    location: string,
    latitude?: number | null,
    longitude?: number | null
  ) => Promise<void>;
}

export default function ConversationView({
  conversation,
  appointment,
  currentUserId,
  onBack,
  onAddMessage,
  onSaveAppointment,
}: ConversationViewProps) {
  const { isDonor, myName, otherName, otherRole } = getParticipants(conversation, currentUserId);

  const [newMessage, setNewMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    onAddMessage({
      id: `msg-${Date.now()}`,
      senderId: currentUserId,
      senderName: myName,
      text: newMessage.trim(),
      timestamp: formatNow(),
    });
    setNewMessage("");
  };

  const handleSave = async (
    scheduledAtIso: string,
    location: string,
    latitude?: number | null,
    longitude?: number | null
  ) => {
    await onSaveAppointment(scheduledAtIso, location, latitude, longitude);
    const sysMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: "system",
      senderName: "Systeme",
      text: `Rendez-vous convenu le ${formatIso(scheduledAtIso)} au lieu suivant : ${location}.`,
      timestamp: formatNow(),
      isSystem: true,
    };
    onAddMessage(sysMsg);
    setIsEditing(false);
  };

  return (
    <ChatWindow
      header={
        <ChatHeader name={otherName} avatarUrl={conversation.contactAvatarUrl} subtitle={otherRole} onBack={onBack}>
          {appointment && (
            <Link
              href="/rendez-vous"
              className="inline-flex h-8 items-center gap-1.5 rounded-[10px] border border-[#E5E7E6] dark:border-[#262F2B] bg-[#EFF5F1] dark:bg-[#0F1915] px-3 text-xs font-semibold text-[#0A5C46] dark:text-[#10B981] transition-colors hover:opacity-90"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              <span>RDV</span>
            </Link>
          )}
        </ChatHeader>
      }
      banner={
        <DonationBanner
          image={conversation.donationImage}
          title={conversation.donationTitle}
          href={`/dons/${conversation.donationId}`}
        />
      }
      pinned={
        <AppointmentBar
          appointment={appointment}
          isEditing={isEditing}
          onToggleEdit={() => setIsEditing((v) => !v)}
          onSave={handleSave}
        />
      }
      messages={conversation.messages}
      currentUserId={currentUserId}
      newMessage={newMessage}
      onChangeMessage={setNewMessage}
      onSendMessage={handleSend}
      isClosed={conversation.status === "CONCLUDED"}
    />
  );
}

function formatIso(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}