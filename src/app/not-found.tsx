import Link from "next/link";

/**
 * 404 for paths outside any locale (rare: the proxy prefixes almost every path,
 * so localized 404s come from `[locale]/not-found.tsx`). No providers here, so
 * plain tokens and a plain link.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="grid min-h-dvh place-items-center bg-background px-5 text-center text-text">
        <main>
          <p className="text-hero text-text-tertiary">404</p>
          <Link href="/" className="mt-6 inline-block text-body-strong text-brand underline underline-offset-4">
            exchange-bd
          </Link>
        </main>
      </body>
    </html>
  );
}
