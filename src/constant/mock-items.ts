// Sample data for landing-page previews. Replace with API data later.
// Data only: names, areas, titles and labels are in `messages/<locale>/marketplace.json`
// (`people.<key>`, `areas.<key>`, `items.<id>.title|wants`, `things.<key>`) and
// category labels in `common.categories.<value>` (MASTER.md §4d).

export type UserKey = "manik" | "hossain" | "puspita" | "rafi" | "nusrat" | "tanvir" | "ayesha" | "sabbir";

export type MockUser = {
  id: string;
  /** Message key for `marketplace.people.<key>` and `marketplace.areas.<key>`. */
  key: UserKey;
};

/** Message keys under `marketplace.things`. */
export type ThingKey = "camera" | "guitar" | "bicycle" | "headphones" | "keyboard" | "smartwatch" | "console" | "speaker";

export type ItemId = "i1" | "i2" | "i3" | "i4" | "i5" | "i6" | "i7" | "i8" | "i9" | "i10" | "i11" | "i12" | "i13" | "i14";

export type ItemCategory = "electronics" | "books" | "sports" | "music" | "home";

export type MockItem = {
  /** Message key for `marketplace.items.<id>.title|wants`. */
  id: ItemId;
  image: string;
  category: ItemCategory;
  owner: MockUser;
  /** Editor's pick, shown first under "Featured". */
  featured?: boolean;
  /** Used only to sort the "Popular" tab. Never displayed (MASTER.md §5: no fake stats). */
  popularity: number;
  /** Used to sort "Recent" and shown as "Listed 2d ago". */
  listedDaysAgo: number;
};

export type GalleryTab = "featured" | "popular" | "recent";

export const galleryTabs: GalleryTab[] = ["featured", "popular", "recent"];

export const users = {
  manik: { id: "u1", key: "manik" },
  hossain: { id: "u2", key: "hossain" },
  puspita: { id: "u3", key: "puspita" },
  rafi: { id: "u4", key: "rafi" },
  nusrat: { id: "u5", key: "nusrat" },
  tanvir: { id: "u6", key: "tanvir" },
  ayesha: { id: "u7", key: "ayesha" },
  sabbir: { id: "u8", key: "sabbir" },
} satisfies Record<string, MockUser>;

/** Filter values; labels are `common.categories.<value>`. */
export const categories: (ItemCategory | "all")[] = ["all", "electronics", "books", "sports", "music", "home"];

export const marketplaceItems: MockItem[] = [
  { id: "i1", image: "https://assets.lummi.ai/assets/QmP9PGGPtQgAdVkgpg9SM32ko7ntJFFawY6ASS6x3cMH8K?auto=format&w=1500", category: "electronics", owner: users.manik, featured: true, popularity: 92, listedDaysAgo: 3 },
  { id: "i2", image: "/images/items/headphones.webp", category: "electronics", owner: users.rafi, popularity: 71, listedDaysAgo: 1 },
  { id: "i3", image: "https://assets.lummi.ai/assets/QmYZ7ENStx5o586mP6CawUXKq7uYFhzGkF5JUUoCTUshXv?auto=format&w=1500", category: "music", owner: users.puspita, featured: true, popularity: 88, listedDaysAgo: 6 },
  { id: "i4", image: "/images/items/sneakers.webp", category: "sports", owner: users.tanvir, popularity: 64, listedDaysAgo: 2 },
  { id: "i5", image: "/images/items/books.webp", category: "books", owner: users.nusrat, featured: true, popularity: 40, listedDaysAgo: 9 },
  { id: "i6", image: "/images/items/console.webp", category: "electronics", owner: users.sabbir, popularity: 97, listedDaysAgo: 4 },
  { id: "i7", image: "/images/items/lamp.webp", category: "home", owner: users.ayesha, featured: true, popularity: 35, listedDaysAgo: 0 },
  { id: "i8", image: "/images/items/football.webp", category: "sports", owner: users.hossain, popularity: 58, listedDaysAgo: 5 },
  { id: "i9", image: "/images/items/keyboard.webp", category: "electronics", owner: users.tanvir, featured: true, popularity: 49, listedDaysAgo: 1 },
  { id: "i10", image: "/images/items/speaker.webp", category: "music", owner: users.rafi, popularity: 76, listedDaysAgo: 8 },
  { id: "i11", image: "/images/items/stool.webp", category: "home", owner: users.nusrat, featured: true, popularity: 22, listedDaysAgo: 2 },
  { id: "i12", image: "/images/items/watch.webp", category: "electronics", owner: users.ayesha, popularity: 83, listedDaysAgo: 7 },
  { id: "i13", image: "/images/items/plant.webp", category: "home", owner: users.manik, popularity: 31, listedDaysAgo: 1 },
  { id: "i14", image: "/images/items/backpack.webp", category: "sports", owner: users.hossain, featured: true, popularity: 67, listedDaysAgo: 3 },
];

/** The 3-person ring shown in the hero (MASTER.md §1 example). Each person gives `gives` to the next; the last gives to the first. */
export const heroRing = [
  { user: users.manik, gives: { thing: "camera", image: "https://assets.lummi.ai/assets/QmP9PGGPtQgAdVkgpg9SM32ko7ntJFFawY6ASS6x3cMH8K?auto=format&w=1500" } },
  { user: users.puspita, gives: { thing: "guitar", image: "https://assets.lummi.ai/assets/QmYZ7ENStx5o586mP6CawUXKq7uYFhzGkF5JUUoCTUshXv?auto=format&w=1500" } },
  { user: users.hossain, gives: { thing: "bicycle", image: "https://assets.lummi.ai/assets/QmeVUB6UGQippUt7Qf5cp1Gr3LTDJuYPKBQrzqCUPrnPsV?auto=format&w=1500" } },
] as const satisfies readonly { user: MockUser; gives: { thing: ThingKey; image: string } }[];

/** The 5-person chain in the "Chains scale" section. Each person gives `gives` to the next. */
export const longChain = [
  { user: users.rafi, gives: { thing: "headphones", image: "/images/items/headphones.webp" } },
  { user: users.tanvir, gives: { thing: "keyboard", image: "/images/items/keyboard.webp" } },
  { user: users.ayesha, gives: { thing: "smartwatch", image: "/images/items/watch.webp" } },
  { user: users.sabbir, gives: { thing: "console", image: "/images/items/console.webp" } },
  { user: users.nusrat, gives: { thing: "speaker", image: "/images/items/speaker.webp" } },
] as const satisfies readonly { user: MockUser; gives: { thing: ThingKey; image: string } }[];
