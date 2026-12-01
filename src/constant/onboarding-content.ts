// All onboarding copy (MASTER.md §5 "Sign-up onboarding"). Keep copy here, not in JSX.

export const onboardingChrome = {
  questions: "Questions?",
  exit: "Exit",
  back: "Back",
  next: "Next",
  getStarted: "Get started",
  createAccount: "Create account",
  creating: "Creating account",
  stepOf: (phase: number) => `Step ${phase}`,
} as const;

export const roadmap = {
  title: "It's easy to start exchanging",
  phases: [
    {
      title: "Tell us what you have",
      body: "Pick a category, add a photo and a short title for something you no longer use.",
      image: "https://assets.lummi.ai/assets/QmSTcsEqQxW2D9BceVZ1pK7VeJcUg91mTEpEFek9SZi1JV",
    },
    {
      title: "Tell us what you want",
      body: "Choose what you'd like in return and where you can hand off.",
      image: "https://assets.lummi.ai/assets/QmTx5mcxCTM5hb93o5ACkvqgpL4KF79b33JwSuAzfa68AG?auto=format&w=1500",
    },
    {
      title: "Meet your chain",
      body: "Watch our AI build a chain around your item, then create an account to lock it in.",
      image: "https://assets.lummi.ai/assets/QmYZ7ENStx5o586mP6CawUXKq7uYFhzGkF5JUUoCTUshXv?auto=format&w=1500",
    },
  ],
} as const;

export const phaseIntros = [
  {
    title: "Tell us what you have",
    body: "In this step, you'll describe one item you'd like to exchange. A clear photo and an honest title help people say yes.",
    image: "https://assets.lummi.ai/assets/QmSTcsEqQxW2D9BceVZ1pK7VeJcUg91mTEpEFek9SZi1JV",
  },
  {
    title: "Tell us what you want",
    body: "Next, tell us what you'd like in return and where you can meet. The more specific, the better the match.",
    image: "https://assets.lummi.ai/assets/QmTx5mcxCTM5hb93o5ACkvqgpL4KF79b33JwSuAzfa68AG?auto=format&w=1500",
  },
  {
    title: "Meet your chain",
    body: "Now the fun part. Our AI puts your item into a chain and shows you how everyone gets what they want.",
    image: "https://assets.lummi.ai/assets/QmX3Wq5LrTZh3fzGNd6c2jYdQGTTgQtEST97xWFkg7Wxgo?auto=format&w=1500",
  },
] as const;

export const categoryStep = {
  title: "Which of these best describes your item?",
} as const;

export const detailsStep = {
  title: "Add a photo and a title",
  body: "One good photo is enough for now. You can add more later.",
  upload: "Upload a photo",
  uploadHint: "JPG, PNG or WebP, up to 10 MB",
  replace: "Replace photo",
  remove: "Remove",
  orSample: "No photo handy? Use a sample",
  tooBig: "That file is over 10 MB. Try a smaller photo.",
  notImage: "That doesn't look like an image file.",
  titleLabel: "Title",
  titlePlaceholder: "e.g. Mirrorless camera with two lenses",
  conditionLabel: "Condition",
  conditions: ["New", "Like new", "Good", "Fair"],
} as const;

export const wantStep = {
  title: "What would you like in return?",
  specificLabel: "Anything specific?",
  specificOptional: "Optional",
  specificPlaceholder: "e.g. Road bicycle, size M",
  suggestions: {
    electronics: ["Headphones", "Smartwatch", "Keyboard", "Speaker"],
    books: ["Novels", "Textbooks", "Comics", "Poetry"],
    sports: ["Football", "Running shoes", "Bicycle", "Backpack"],
    music: ["Guitar", "Ukulele", "Speaker", "Keyboard"],
    home: ["Lamp", "Plant", "Stool", "Desk"],
  },
} as const;

export const locationStep = {
  title: "Where can you hand off?",
  body: "Most chains close inside one city. Pick the hub closest to you.",
  hubs: [
    { value: "dhaka", label: "Dhaka", areas: "Mirpur, Dhanmondi, Gulshan, Uttara" },
    { value: "chattogram", label: "Chattogram", areas: "Agrabad, GEC, Nasirabad" },
    { value: "sylhet", label: "Sylhet", areas: "Zindabazar, Amberkhana" },
    { value: "khulna", label: "Khulna", areas: "Sonadanga, Boyra" },
    { value: "rajshahi", label: "Rajshahi", areas: "Shaheb Bazar, Uposhohor" },
  ],
  courierLabel: "Courier is fine for long distance",
  courierHint: "Lets us include people from other cities in your chain.",
} as const;

export const matchingStep = {
  badge: "AI",
  title: "Our AI is finding your chain",
  lines: [
    (item: string) => `Scanning listings for people who want your ${item.toLowerCase()}`,
    (want: string) => `Finding someone with ${want.toLowerCase()}`,
    () => "Closing the loop",
  ],
} as const;

export const chainStep = {
  title: "Our AI found a chain for you",
  body: "Here's how a 3-person chain could work with your item.",
  you: "You",
  youGive: (item: string, receiver: string) => `You give your ${item.toLowerCase()} to ${receiver}`,
  handoff: (giver: string, item: string, receiver: string) => `${giver} gives ${item.toLowerCase()} to ${receiver}`,
  youReceive: (item: string, giver: string) => `You get ${item.toLowerCase()} from ${giver}`,
  complete: "Everyone's happy",
  note: "Preview built from sample listings. Create an account to see real matches.",
} as const;

export const accountStep = {
  title: "Create your account to lock in this chain",
  google: "Continue with Google",
  googleUnavailable: "Google sign-in is coming soon. Use email for now.",
  or: "or",
  name: "Full name",
  email: "Email",
  password: "Password",
  showPassword: "Show password",
  hidePassword: "Hide password",
  rules: ["At least 8 characters", "Contains a letter", "Contains a number"],
  terms: "I agree to the Terms and Privacy Policy",
  haveAccount: "Already have an account?",
  login: "Log in",
} as const;

export const successStep = {
  title: (firstName: string) => `Welcome, ${firstName}.`,
  body: "Your listing and chain preview are saved. We'll let you know as soon as real members confirm a chain with you.",
  cta: "Back to home",
} as const;
