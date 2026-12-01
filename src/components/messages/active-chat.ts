import type { ObjectId, PublicUser } from "@/store/api/api-types";
import type { Conversation, ConversationTarget, ConversationType, OutgoingMessage } from "@/store/features/chat/chat-types";
import { conversationImage, conversationTitle, isReadOnly, socketTarget, type TitleFallbacks } from "@/store/features/chat/chat-utils";

/** Everything the conversation pane needs, whether it came from a list row or a `?user=` deep link. */
export type ActiveChat = {
  /** Stable key for remounting the pane. */
  key: string;
  type: ConversationType;
  conversationId?: ObjectId;
  title: string;
  image?: string;
  /** The other person in a direct chat (presence, profile link). */
  directUserId?: ObjectId;
  participants: PublicUser[];
  history: ConversationTarget;
  send: OutgoingMessage;
  /** `message-<id>` event for this conversation. */
  event: string;
  readOnly: boolean;
  row?: Conversation;
};

export function chatFromRow(row: Conversation, fallback: TitleFallbacks): ActiveChat | null {
  const target = socketTarget(row);
  if (!target) return null;
  return {
    key: row._id,
    type: row.type,
    conversationId: row._id,
    title: conversationTitle(row, fallback),
    image: conversationImage(row),
    directUserId: row.type === "one-two-one" ? row.userData?._id : undefined,
    participants: row.participants ?? row.chatGroup?.participants ?? (row.userData ? [row.userData] : []),
    history: { conversationId: row._id },
    send: target.payload,
    event: target.event,
    readOnly: isReadOnly(row),
    row,
  };
}

/** A direct chat with someone we haven't messaged yet (`/messages?user=<profileId>`). */
export function chatFromUser(user: PublicUser): ActiveChat {
  return {
    key: `user:${user._id}`,
    type: "one-two-one",
    title: user.name,
    image: user.profile_image,
    directUserId: user._id,
    participants: [user],
    history: { userId: user._id },
    send: { receiver: user._id },
    event: `message-${user._id}`,
    readOnly: false,
  };
}
