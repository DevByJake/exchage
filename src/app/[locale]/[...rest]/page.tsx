import { notFound } from "next/navigation";

/** Unknown paths inside a locale render the localized `[locale]/not-found`. */
export default function CatchAll() {
  notFound();
}
