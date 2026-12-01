// In page order (MASTER.md §5).
export const mainNav = [
  { label: "Marketplace", href: "/#marketplace" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Community", href: "/#community" },
  { label: "Trust", href: "/#trust" },
  { label: "FAQ", href: "/#faq" },
] as const;

export const authLabels = {
  login: "Log in",
  signup: "Sign up",
} as const;

export const authLinks = {
  login: "/login",
  signup: "/signup",
} as const;

export const footerNav = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Marketplace", href: "/#marketplace" },
      { label: "Exchange chains", href: "/#chains" },
      { label: "Trust & safety", href: "/#trust" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Press", href: "/press" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQ", href: "/#faq" },
      { label: "Help center", href: "/help" },
      { label: "Safety tips", href: "/safety" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
      { label: "Cookies", href: "/cookies" },
    ],
  },
] as const;

export const socialLinks = [
  { label: "Facebook", href: "https://facebook.com", icon: "facebook" },
  { label: "Instagram", href: "https://instagram.com", icon: "instagram" },
  { label: "LinkedIn", href: "https://linkedin.com", icon: "linkedin" },
  { label: "X", href: "https://x.com", icon: "x" },
] as const;
