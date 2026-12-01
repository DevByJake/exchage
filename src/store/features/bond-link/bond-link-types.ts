import type { IsoDate, ObjectId, PageQuery, PublicUser } from "@/store/api/api-types";
import type { BondRequestStatus } from "../bond-request/bond-request-types";

/** API_WEBSITE.md §5 and §14 BondLink. */

export type BondLinkStatus = "Ongoing" | "Completed" | "Canceled";

export type BondLinkRequest = {
  _id: ObjectId;
  offer: string;
  want: string;
  status: BondRequestStatus;
  user: PublicUser;
};

export type BondLink = {
  _id: ObjectId;
  name: string;
  participants: PublicUser[];
  requestedBonds: BondLinkRequest[];
  status: BondLinkStatus;
  markAsCompletedBy: ObjectId[];
  isMarkAsCompletedByYou: boolean;
  completedCount: number;
  participantCount: number;
  completedAt: IsoDate | null;
  canceledBy: ObjectId | null;
  cancelReason: string;
  canceledAt: IsoDate | null;
  createdAt: IsoDate;
  updatedAt: IsoDate;
};

export type BondLinkDetail = BondLink & {
  conversationId: ObjectId | null;
  canRate: boolean;
  myRatings: { rated: ObjectId; rating: number }[];
};

export type CreateBondLinkInput = {
  /** 1–100 chars. */
  name: string;
  /** 2–10 bond request ids, usually one match cycle. */
  requestedBonds: ObjectId[];
};

export type MyBondLinksQuery = PageQuery & { status?: BondLinkStatus };

/** URL `?status=` values for /bonds. Lives here (not in the client view) so Server Components can read it. */
export const BOND_LINK_STATUS_FILTERS = ["Ongoing", "Completed", "Canceled"] as const satisfies readonly BondLinkStatus[];
