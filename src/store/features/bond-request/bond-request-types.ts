import type { IsoDate, ObjectId } from "@/store/api/api-types";

/** API_WEBSITE.md §4 and §14 BondRequest. */

export type BondRequestStatus = "waiting_for_link" | "linked" | "expired" | "cancelled";

/** GeoJSON point. Coordinates are **[longitude, latitude]**. */
export type GeoPoint = {
  type: "Point";
  coordinates: [longitude: number, latitude: number];
};

export type BondRequest = {
  _id: ObjectId;
  user: ObjectId;
  offer: string;
  want: string;
  description?: string;
  location: GeoPoint;
  radius: number;
  status: BondRequestStatus;
  isLinked: boolean;
  isPause: boolean;
  expiresAt: IsoDate;
  createdAt: IsoDate;
  updatedAt: IsoDate;
};

/** A row from `GET /bond-request/my`, with the active bond link (or null). */
export type MyBondRequest = BondRequest & {
  bondLink: { _id: ObjectId; name: string; status: "Ongoing" | "Completed" | "Canceled" } | null;
};

export type MyBondRequestsQuery = {
  page?: number;
  limit?: number;
  status?: BondRequestStatus;
};

export type UpdateBondRequestInput = Partial<Pick<CreateBondRequestInput, "offer" | "want" | "description" | "location" | "radius">>;

export type CreateBondRequestInput = {
  /** 1–500 chars. */
  offer: string;
  /** 1–500 chars. */
  want: string;
  /** ≤ 1000 chars. */
  description?: string;
  location: GeoPoint;
  /** km, > 0 and ≤ 500 (backend default 50). */
  radius?: number;
};

export type MatchUser = {
  _id: ObjectId;
  name: string;
  profile_image?: string;
};

export type MatchRequest = {
  _id: ObjectId;
  offer: string;
  want: string;
  radius?: number;
  distanceKm: number;
  user: MatchUser;
  wantColor: string;
  offerColor: string;
};

/** One cycle: each request's want is met by the next request's offer (wrapping around). */
export type MatchCycle = {
  matchScore: number;
  type: "entry" | "surprise" | "empty";
  matchRequest: MatchRequest[];
};

/** Matching runs in the background; poll while `queued`/`processing`. */
export type MatchStatus = "queued" | "processing" | "done" | "paused" | "linked" | "expired";

export type BondRequestMatches = {
  status: MatchStatus;
  cached?: boolean;
  total?: number;
  page?: number;
  limit?: number;
  data?: MatchCycle[];
};

export type BondRequestMatchesArgs = {
  bondRequestId: ObjectId;
  page?: number;
  limit?: number;
};

export const PENDING_MATCH_STATUSES: readonly MatchStatus[] = ["queued", "processing"];

/** URL `?status=` values for /requests. Lives here (not in the client view) so Server Components can read it. */
export const REQUEST_STATUS_FILTERS = ["waiting_for_link", "linked", "expired"] as const;
