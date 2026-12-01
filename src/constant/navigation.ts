// Hrefs only; link labels are in messages (MASTER.md §4d).

export const authLinks = {
  login: "/login",
  signup: "/signup",
} as const;

export const socialLinks = [
  { label: "Facebook", href: "https://facebook.com", icon: "facebook" },
  { label: "Instagram", href: "https://instagram.com", icon: "instagram" },
  { label: "LinkedIn", href: "https://linkedin.com", icon: "linkedin" },
  { label: "X", href: "https://x.com", icon: "x" },
] as const;
