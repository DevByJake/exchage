import type { routing } from "./routing";
import type app from "../messages/en/app.json";
import type auth from "../messages/en/auth.json";
import type bonds from "../messages/en/bonds.json";
import type common from "../messages/en/common.json";
import type contact from "../messages/en/contact.json";
import type content from "../messages/en/content.json";
import type dashboard from "../messages/en/dashboard.json";
import type home from "../messages/en/home.json";
import type layout from "../messages/en/layout.json";
import type marketplace from "../messages/en/marketplace.json";
import type messages from "../messages/en/messages.json";
import type notifications from "../messages/en/notifications.json";
import type onboarding from "../messages/en/onboarding.json";
import type profile from "../messages/en/profile.json";
import type requests from "../messages/en/requests.json";
import type saved from "../messages/en/saved.json";
import type settings from "../messages/en/settings.json";
import type site from "../messages/en/site.json";

/** English is the source of truth: every `t("…")` key is type-checked against it. */
type Messages = {
  common: typeof common;
  site: typeof site;
  layout: typeof layout;
  home: typeof home;
  marketplace: typeof marketplace;
  content: typeof content;
  contact: typeof contact;
  auth: typeof auth;
  onboarding: typeof onboarding;
  app: typeof app;
  dashboard: typeof dashboard;
  requests: typeof requests;
  bonds: typeof bonds;
  notifications: typeof notifications;
  messages: typeof messages;
  profile: typeof profile;
  saved: typeof saved;
  settings: typeof settings;
};

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: Messages;
  }
}
