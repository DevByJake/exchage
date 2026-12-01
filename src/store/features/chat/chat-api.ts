import type { ApiEnvelope, ObjectId } from "@/store/api/api-types";
import { baseApi, unwrapEnvelope } from "@/store/api/base-api";
import { toMultipart } from "@/store/api/form-data";
import type {
  ChatGroup,
  ChatListPage,
  ChatListQuery,
  ChatMessage,
  ConversationTarget,
  CreateChatGroupInput,
  MediaFilesPage,
  MessagesPage,
  UploadConversationFilesInput,
  UploadedFiles,
} from "./chat-types";

const CONVERSATIONS = { type: "Conversation" as const, id: "LIST" };
const CHAT_PAGE_SIZE = 20;
const MESSAGE_PAGE_SIZE = 30;

const nextPage = (meta: { page: number; totalPages: number }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined);
/** Required by RTK whenever `maxPages` is set (pages dropped from the front can be re-fetched). */
const previousPage = (meta: { page: number }) => (meta.page > 1 ? meta.page - 1 : undefined);

/** Stable cache key for a conversation target (used by socket cache updates too). */
export const targetKey = (target: ConversationTarget) => Object.entries(target)[0].join(":");

/**
 * Chat REST (API_WEBSITE.md §8–9). Messages are **sent** over Socket.IO; these
 * endpoints load lists/history and manage files and groups. Live updates are
 * written into these caches by the realtime layer.
 */
export const chatApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getChatList: build.infiniteQuery<ChatListPage, ChatListQuery, number>({
      infiniteQueryOptions: { initialPageParam: 1, getNextPageParam: (last) => nextPage(last.meta), getPreviousPageParam: (first) => previousPage(first.meta), maxPages: 10 },
      query: ({ queryArg, pageParam }) => ({
        url: "/conversation/get-chat-list",
        params: { page: pageParam, limit: CHAT_PAGE_SIZE, searchTerm: queryArg.searchTerm || undefined, type: queryArg.type },
      }),
      transformResponse: unwrapEnvelope<ChatListPage>,
      providesTags: [CONVERSATIONS],
    }),

    /** Newest first; "next page" = older messages. */
    getMessages: build.infiniteQuery<MessagesPage, ConversationTarget, number>({
      infiniteQueryOptions: { initialPageParam: 1, getNextPageParam: (last) => nextPage(last.meta), getPreviousPageParam: (first) => previousPage(first.meta), maxPages: 50 },
      query: ({ queryArg, pageParam }) => ({
        url: "/message/get-messages",
        params: { ...queryArg, page: pageParam, limit: MESSAGE_PAGE_SIZE },
      }),
      transformResponse: unwrapEnvelope<MessagesPage>,
      providesTags: (_r, _e, target) => [{ type: "Message", id: targetKey(target) }],
      keepUnusedDataFor: 120,
    }),

    getMediaFiles: build.query<MediaFilesPage, { conversationId: ObjectId; page?: number }>({
      query: ({ conversationId, page = 1 }) => ({ url: `/conversation/get-media-files/${conversationId}`, params: { page, limit: 30 } }),
      transformResponse: unwrapEnvelope<MediaFilesPage>,
    }),

    deleteMessage: build.mutation<ChatMessage, ObjectId>({
      query: (id) => ({ url: `/message/delete-message/${id}`, method: "DELETE" }),
      transformResponse: unwrapEnvelope<ChatMessage>,
      // The `message-deleted` socket event updates open conversations.
    }),

    uploadConversationFiles: build.mutation<UploadedFiles, UploadConversationFilesInput>({
      query: ({ images, videos, pdfs }) => ({
        url: "/file-upload/upload-conversation-files",
        method: "POST",
        body: toMultipart({ conversation_image: images, conversation_video: videos, conversation_pdf: pdfs }),
      }),
      transformResponse: unwrapEnvelope<UploadedFiles>,
    }),

    deleteUploadedFiles: build.mutation<null, string[]>({
      query: (files) => ({ url: "/file-upload/delete-files", method: "POST", body: { files } }),
      transformResponse: (r: ApiEnvelope<null>) => r.data,
    }),

    createChatGroup: build.mutation<ChatGroup, CreateChatGroupInput>({
      query: ({ image, ...data }) => ({
        url: "/chat-group/create",
        method: "POST",
        body: toMultipart({ group_chat_image: image }, data),
      }),
      transformResponse: unwrapEnvelope<ChatGroup>,
      invalidatesTags: [CONVERSATIONS],
    }),

    updateChatGroup: build.mutation<ChatGroup, { id: ObjectId; name?: string; image?: File | null }>({
      query: ({ id, name, image }) => ({
        url: `/chat-group/update/${id}`,
        method: "PATCH",
        body: toMultipart({ group_chat_image: image }, { name }),
      }),
      transformResponse: unwrapEnvelope<ChatGroup>,
      invalidatesTags: (_r, _e, { id }) => [CONVERSATIONS, { type: "ChatGroup", id }],
    }),

    addChatGroupMember: build.mutation<ChatGroup, { id: ObjectId; memberId: ObjectId }>({
      query: ({ id, memberId }) => ({ url: `/chat-group/add-member/${id}`, method: "POST", body: { memberId } }),
      transformResponse: unwrapEnvelope<ChatGroup>,
      invalidatesTags: (_r, _e, { id }) => [CONVERSATIONS, { type: "ChatGroup", id }],
    }),

    removeChatGroupMember: build.mutation<ChatGroup, { id: ObjectId; memberId: ObjectId }>({
      query: ({ id, memberId }) => ({ url: `/chat-group/remove-member/${id}`, method: "POST", body: { memberId } }),
      transformResponse: unwrapEnvelope<ChatGroup>,
      invalidatesTags: (_r, _e, { id }) => [CONVERSATIONS, { type: "ChatGroup", id }],
    }),
  }),
});

export const {
  useGetChatListInfiniteQuery,
  useGetMessagesInfiniteQuery,
  useGetMediaFilesQuery,
  useDeleteMessageMutation,
  useUploadConversationFilesMutation,
  useDeleteUploadedFilesMutation,
  useCreateChatGroupMutation,
  useUpdateChatGroupMutation,
  useAddChatGroupMemberMutation,
  useRemoveChatGroupMemberMutation,
} = chatApi;
