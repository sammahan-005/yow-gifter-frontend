import Avatar from "@/components/ui/Avatar";
import { getParticipants } from "@/lib/chat";
import type { Conversation } from "@/types";

interface ConversationListItemProps {
  conversation: Conversation;
  currentUserId: string;
  isSelected: boolean;
  hasAppointment?: boolean;
  onSelect: () => void;
}

export default function ConversationListItem({
  conversation,
  currentUserId,
  isSelected,
  hasAppointment = false,
  onSelect,
}: ConversationListItemProps) {
  const { otherName, relation } = getParticipants(conversation, currentUserId);
  const last = conversation.messages[conversation.messages.length - 1];
  const hasUnread = Boolean(last && last.senderId !== currentUserId && last.isRead === false);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left flex items-center gap-3 px-4 py-3.5 border-l-2 transition-colors cursor-pointer ${
        isSelected
          ? "border-[#0A5C46] dark:border-[#10B981] bg-[#EFF5F1] dark:bg-[#141917]"
          : "border-transparent hover:bg-[#F2F3F2]/70 dark:hover:bg-[#141917]/60"
      }`}
    >
      <div className="relative shrink-0">
        <Avatar name={otherName} src={conversation.contactAvatarUrl} />
        {hasUnread && (
          <span
            aria-label="Message non lu"
            className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#0A5C46] dark:bg-[#10B981] ring-2 ring-[#FAFAFA] dark:ring-[#0B0E0D]"
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <h4 className="font-heading text-sm font-semibold text-[#111312] dark:text-[#F1F4F2] truncate">
            {otherName}
          </h4>
          <span className="text-[11px] text-[#5A615E] dark:text-[#A1ABA6] shrink-0">
            {last?.timestamp}
          </span>
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          <p className="text-xs font-medium text-[#111312]/80 dark:text-[#F1F4F2]/80 truncate flex-1">
            {conversation.donationTitle}
          </p>
          {conversation.status === "CONCLUDED" ? (
            <span className="shrink-0 rounded-[6px] bg-[#F2F3F2] dark:bg-[#1B221F] px-1.5 py-0.5 text-[10px] font-medium text-[#5A615E] dark:text-[#A1ABA6]">
              Clôturée
            </span>
          ) : hasAppointment ? (
            <span className="shrink-0 rounded-[6px] bg-[#EFF5F1] dark:bg-[#0F1915] px-1.5 py-0.5 text-[10px] font-semibold text-[#0A5C46] dark:text-[#10B981]">
              RDV
            </span>
          ) : null}
        </div>
        <p
          className={`text-xs truncate mt-0.5 ${
            hasUnread
              ? "font-semibold text-[#111312] dark:text-[#F1F4F2]"
              : "text-[#5A615E] dark:text-[#A1ABA6]"
          }`}
        >
          <span>{relation}</span>
          {last?.text && ` · ${last.text}`}
        </p>
      </div>
    </button>
  );
}
