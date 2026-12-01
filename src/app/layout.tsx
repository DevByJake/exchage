import "./globals.css";

/**
 * Pass-through root layout: `<html>` lives in `app/[locale]/layout.tsx` so its
 * `lang` matches the page (MASTER.md §4d). Needed for the global `not-found`.
 */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
