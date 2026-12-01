import type { IsoDate, ObjectId } from "@/store/api/api-types";

export type Gender = "MALE" | "FEMALE";

/** The signed-in user's profile (API_WEBSITE.md §14 Profile). `_id` is the profile id used everywhere. */
export type Profile = {
  _id: ObjectId;
  /** Account id. Rarely needed; the API uses the profile id. */
  user: ObjectId;
  name: string;
  email: string;
  phone?: string;
  profile_image?: string;
  cover_image?: string;
  gender?: Gender;
  dateOfBirth?: IsoDate;
  address?: string;
  bio?: string;
  createdAt: IsoDate;
  updatedAt: IsoDate;
};

/** Anyone's public profile (API_WEBSITE.md §3). */
export type PublicProfile = {
  _id: ObjectId;
  name: string;
  profile_image?: string;
  cover_image?: string;
  bio?: string;
  address?: string;
  memberSince: IsoDate;
  rating: { average: number; count: number };
  completedBonds: number;
};

/** Editable profile fields; email can't be changed. */
export type UpdateProfileInput = {
  name?: string;
  phone?: string;
  gender?: Gender;
  dateOfBirth?: string;
  address?: string;
  bio?: string;
  profileImage?: File | null;
  coverImage?: File | null;
};
