"use client";


import { Link } from "@/i18n/navigation";
import { appLinks } from "@/constant/app-navigation";
import { authLinks } from "@/constant/navigation";
import { useAppSelector } from "@/store/hooks";
import { selectIsAuthenticated } from "@/store/features/auth/auth-slice";

/**
 * "Start exchanging" CTA target: sign up for guests, a new request for members
 * (MASTER.md §5c Navbar by auth state). Works inside `<Button asChild>`.
 */
export function StartLink(props: Omit<React.ComponentProps<typeof Link>, "href">) {
  const signedIn = useAppSelector(selectIsAuthenticated);
  return <Link {...props} href={signedIn ? appLinks.newRequest : authLinks.signup} />;
}
