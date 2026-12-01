import type { IsoDate, ObjectId, PaginationMeta, PublicUser } from "@/store/api/api-types";

/** API_WEBSITE.md §6. */

export type RatingValue = 1 | 2 | 3 | 4 | 5;

export type Rating = {
  _id: ObjectId;
  rating: RatingValue;
  want: string;
  offer: string;
  bondLink: ObjectId;
  ratedBy: PublicUser;
  createdAt: IsoDate;
};

export type RatingSummary = {
  average: number;
  count: number;
  distribution: Record<"1" | "2" | "3" | "4" | "5", number>;
};

export type RatingsPage = {
  summary: RatingSummary;
  meta: PaginationMeta;
  result: Rating[];
};

export type AddRatingInput = {
  bondLink: ObjectId;
  /** Profile id of the person being rated. */
  userId: ObjectId;
  rating: RatingValue;
};
