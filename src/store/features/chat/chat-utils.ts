import type { ObjectId, PublicUser } from "@/store/api/api-types";
import type { ChatMessage, Conversation, ConversationTarget } from "./chat-types";

/** Sender id regardless of payload shape (REST: id string; socket: user object). */
export function senderIdOf(message: Pick<ChatMessage, "msgByUserId">): ObjectId {
  return typeof message.msgByUserId === "string" ? message.msgByUserId : message.msgByUserId._id;
}

/** Sender object if the payload has one. */
export function senderOf(message: ChatMessage): PublicUser | null {
  if (message.userDetails) return message.userDetails;
  return typeof message.msgByUserId === "string" ? null : message.msgByUserId;
}

/** Fallback titles when the row has no name (translated by the caller: `messages.fallbackTitle`). */
export type TitleFallbacks = { direct: string; bond: string; group: string };

export function conversationTitle(c: Conversation, fallback: TitleFallbacks): string {
  if (c.type === "one-two-one") return c.userData?.name ?? fallback.direct;
  if (c.type === "bond-link-group") return c.bondLink?.name ?? fallback.bond;
  return c.chatGroup?.name ?? fallback.group;
}

export function conversationImage(c: Conversation): string | undefined {
  if (c.type === "one-two-one") return c.userData?.profile_image;
  if (c.type === "chat-group") return c.chatGroup?.group_chat_image;
  return undefined;
}

/** The REST target to load history for a conversation row. */
export function historyTarget(c: Conversation): ConversationTarget {
  return { conversationId: c._id };
}

/** The socket `send-message` target, and the `message-<id>` event this conversation listens to. */
type SocketTarget = {
  payload: { receiver: ObjectId } | { bondLinkId: ObjectId } | { chatGroupId: ObjectId };
  event: string;
};

export function socketTarget(c: Conversation): SocketTarget | null {
  if (c.type === "one-two-one" && c.userData) return { payload: { receiver: c.userData._id }, event: `message-${c.userData._id}` };
  if (c.type === "bond-link-group" && c.bondLink) return { payload: { bondLinkId: c.bondLink._id }, event: `message-${c.bondLink._id}` };
  if (c.type === "chat-group" && c.chatGroup) return { payload: { chatGroupId: c.chatGroup._id }, event: `message-${c.chatGroup._id}` };
  return null;
}

/** Translated preview strings (`messages.preview`); `you` wraps the text for your own messages. */
export type PreviewCopy = { none: string; deleted: string; photo: string; video: string; pdf: string; you: (text: string) => string };

export function lastMessagePreview(c: Conversation, myId: ObjectId | undefined, copy: PreviewCopy): string {
  const m = c.lastMessage;
  if (!m) return copy.none;
  if (m.isDeleted) return copy.deleted;
  const body = m.text || (m.imageUrl?.length ? copy.photo : m.videoUrl?.length ? copy.video : m.pdfUrl?.length ? copy.pdf : "");
  return myId && m.msgByUserId === myId ? copy.you(body) : body;
}

/** Bond-link chats become read-only once the link is canceled (API_WEBSITE.md §5). */
export function isReadOnly(c: Conversation): boolean {
  return c.type === "bond-link-group" && c.bondLink?.status === "Canceled";
}
