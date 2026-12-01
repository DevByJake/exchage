import type { ObjectId } from "@/store/api/api-types";

/** API_WEBSITE.md §12–13. */

export type FeedbackInput = {
  name: string;
  description: string;
};

export const INCIDENT_TYPES = ["Unprofessional Behavior", "Failure to collaborate", "Spam", "Other"] as const;
export type IncidentType = (typeof INCIDENT_TYPES)[number];

export type ReportInput = {
  /** Profile id of the person being reported. */
  reportTo: ObjectId;
  incidentType: IncidentType;
  additionalNote?: string;
};

export type ContactInput = {
  /** ≤ 100 */
  name: string;
  email: string;
  /** ≤ 30 */
  phone?: string;
  /** ≤ 5000 */
  message: string;
};

export type Banner = {
  _id: ObjectId;
  image: string;
};
