import type { IsoDate, ObjectId, PageQuery } from "@/store/api/api-types";

/** "Bonds" in API_WEBSITE.md §7: a user's saved want/offer pairs (separate from bond requests). */

export type SavedBond = {
  _id: ObjectId;
  offer: string;
  want: string;
  tag: string;
  createdAt?: IsoDate;
  updatedAt?: IsoDate;
};

export type SavedBondInput = {
  offer: string;
  want: string;
  tag: string;
};

export type SavedBondsQuery = PageQuery & { sort?: string };

export type SavedBondFilterItems = {
  wantItems: string[];
  offerItems: string[];
};
