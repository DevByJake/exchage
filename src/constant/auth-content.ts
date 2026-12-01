// Copy for the auth pages (MASTER.md §5 "Auth pages"). Keep copy here, not in JSX.

export const authChrome = {
  backHome: "Back to home",
  panelChip: "AI match",
  panelTitle: "Your next chain is already forming.",
  panelBody: "Log in to see the chains our AI has lined up for your listings.",
} as const;

export const loginContent = {
  title: "Welcome back",
  body: "Log in to check your chains and listings.",
  google: "Continue with Google",
  googleUnavailable: "Google sign-in is coming soon. Use email for now.",
  or: "or",
  email: "Email",
  password: "Password",
  forgot: "Forgot password?",
  remember: "Keep me logged in",
  submit: "Log in",
  submitting: "Logging in",
  noAccount: "New here?",
  createAccount: "Create an account",
  welcome: (name: string) => `Welcome back, ${name}.`,
} as const;
