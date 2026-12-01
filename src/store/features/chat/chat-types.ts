import type { IsoDate, ObjectId, PaginationMeta, PublicUser } from "@/store/api/api-types";

/** API_WEBSITE.md §8–10. */

export type ConversationType = "one-two-one" | "bond-link-group" | "chat-group";

export type ChatMessage = {
  _id: ObjectId;
  conversationId: ObjectId;
  text: string;
  imageUrl: string[];
  videoUrl: string[];
  pdfUrl: string[];
  /** REST history: the sender's profile id. Socket payloads: the sender object. */
  msgByUserId: ObjectId | PublicUser;
  /** REST history only. */
  userDetails?: PublicUser;
  isMyMessage?: boolean;
  seen?: boolean;
  seenCount?: number;
  seenBy?: ObjectId[];
  isDeleted: boolean;
  createdAt: IsoDate;
  updatedAt?: IsoDate;
};

export type ConversationLastMessage = Pick<
  ChatMessage,
  "_id" | "text" | "imageUrl" | "videoUrl" | "pdfUrl" | "isDeleted" | "createdAt"
> & { msgByUserId: ObjectId };

export type ChatGroupSummary = {
  _id: ObjectId;
  name: string;
  group_chat_image?: string;
  creator?: ObjectId;
  participants?: PublicUser[];
};

/** A row of `GET /conversation/get-chat-list` (and of the `conversation` socket event). */
export type Conversation = {
  _id: ObjectId;
  type: ConversationType;
  /** The other user, for direct chats. */
  userData: PublicUser | null;
  participants?: PublicUser[];
  lastMessage: ConversationLastMessage | null;
  chatGroup: ChatGroupSummary | null;
  bondLink: { _id: ObjectId; name: string; status: "Ongoing" | "Completed" | "Canceled" } | null;
  unseenMsg: number;
  created_at?: IsoDate;
  updated_at?: IsoDate;
};

/** Note the list key: `data.data` (not `result`). */
export type ChatListPage = {
  meta: PaginationMeta;
  data: Conversation[];
};

export type ChatListQuery = {
  searchTerm?: string;
  type?: ConversationType;
};

/** Identify a conversation with exactly one of these. */
export type ConversationTarget =
  | { conversationId: ObjectId }
  | { userId: ObjectId }
  | { bondLinkId: ObjectId }
  | { chatGroupId: ObjectId };

export type MessagesPage = {
  conversationId: ObjectId;
  meta: PaginationMeta;
  /** Newest first. */
  result: ChatMessage[];
};

export type MediaFilesPage = {
  meta: PaginationMeta;
  urls: string[];
};

export type UploadedFiles = {
  images: string[];
  videos: string[];
  pdfs: string[];
};

export type UploadConversationFilesInput = {
  images?: File[];
  videos?: File[];
  pdfs?: File[];
};

export type ChatGroup = {
  _id: ObjectId;
  name: string;
  group_chat_image?: string;
  creator: ObjectId;
  participants: (ObjectId | PublicUser)[];
};

export type CreateChatGroupInput = {
  name: string;
  /** 2–256 other users (profile ids). */
  participants: ObjectId[];
  image?: File | null;
};

/** What the socket `send-message` event takes (exactly one target). */
export type OutgoingMessage = ({ receiver: ObjectId } | { bondLinkId: ObjectId } | { chatGroupId: ObjectId }) & {
  text?: string;
  imageUrl?: string[];
  videoUrl?: string[];
  pdfUrl?: string[];
};
