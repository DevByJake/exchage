import type { IsoDate, ObjectId, PaginationMeta } from "@/store/api/api-types";

/** API_WEBSITE.md §11. */

export type NotificationType =
  | "BOND_MATCH"
  | "BOND_REQUEST_EXPIRED"
  | "BOND_LINK_CREATED"
  | "BOND_LINK_COMPLETED"
  | "BOND_LINK_CANCELED"
  | "RATING"
  | "FEEDBACK"
  | "GENERAL";

export type AppNotification = {
  _id: ObjectId;
  title: string;
  message: string;
  type: NotificationType;
  redirectId?: ObjectId | null;
  receiver: ObjectId;
  isSeen?: boolean;
  createdAt: IsoDate;
};

export type NotificationsPage = {
  meta: PaginationMeta & { unseenCount: number };
  result: AppNotification[];
};
