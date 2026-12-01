// Sample data for landing-page previews. Replace with API data later.

export type MockUser = {
  id: string;
  name: string;
  area: string;
};

export type ItemCategory = "electronics" | "books" | "sports" | "music" | "home";

export type MockItem = {
  id: string;
  title: string;
  image: string;
  category: ItemCategory;
  wants: string;
  owner: MockUser;
  /** Editor's pick, shown first under "Featured". */
  featured?: boolean;
  /** Used only to sort the "Popular" tab. Never displayed (MASTER.md §5: no fake stats). */
  popularity: number;
  /** Used to sort "Recent" and shown as "Listed 2d ago". */
  listedDaysAgo: number;
};

export type GalleryTab = "featured" | "popular" | "recent";

export const galleryTabs: { value: GalleryTab; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "popular", label: "Popular" },
  { value: "recent", label: "Recent" },
];

export const users = {
  manik: { id: "u1", name: "Manik", area: "Mirpur, Dhaka" },
  hossain: { id: "u2", name: "Hossain", area: "Agrabad, Chattogram" },
  puspita: { id: "u3", name: "Puspita", area: "Zindabazar, Sylhet" },
  rafi: { id: "u4", name: "Rafi", area: "Dhanmondi, Dhaka" },
  nusrat: { id: "u5", name: "Nusrat", area: "Sonadanga, Khulna" },
  tanvir: { id: "u6", name: "Tanvir", area: "Uttara, Dhaka" },
  ayesha: { id: "u7", name: "Ayesha", area: "Shaheb Bazar, Rajshahi" },
  sabbir: { id: "u8", name: "Sabbir", area: "Gulshan, Dhaka" },
} satisfies Record<string, MockUser>;

export const categories: { value: ItemCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "electronics", label: "Electronics" },
  { value: "books", label: "Books" },
  { value: "sports", label: "Sports" },
  { value: "music", label: "Music" },
  { value: "home", label: "Home" },
];

export const marketplaceItems: MockItem[] = [
  { id: "i1", title: "Mirrorless camera", image: "https://assets.lummi.ai/assets/QmP9PGGPtQgAdVkgpg9SM32ko7ntJFFawY6ASS6x3cMH8K?auto=format&w=1500", category: "electronics", wants: "Road bicycle", owner: users.manik, featured: true, popularity: 92, listedDaysAgo: 3 },
  { id: "i2", title: "Over-ear headphones", image: "/images/items/headphones.webp", category: "electronics", wants: "Mechanical keyboard", owner: users.rafi, popularity: 71, listedDaysAgo: 1 },
  { id: "i3", title: "Acoustic guitar", image: "https://assets.lummi.ai/assets/QmYZ7ENStx5o586mP6CawUXKq7uYFhzGkF5JUUoCTUshXv?auto=format&w=1500", category: "music", wants: "Film camera", owner: users.puspita, featured: true, popularity: 88, listedDaysAgo: 6 },
  { id: "i4", title: "Running shoes, size 42", image: "/images/items/sneakers.webp", category: "sports", wants: "Football", owner: users.tanvir, popularity: 64, listedDaysAgo: 2 },
  { id: "i5", title: "Poetry collection", image: "/images/items/books.webp", category: "books", wants: "Desk lamp", owner: users.nusrat, featured: true, popularity: 40, listedDaysAgo: 9 },
  { id: "i6", title: "Game console + controller", image: "/images/items/console.webp", category: "electronics", wants: "Smartwatch", owner: users.sabbir, popularity: 97, listedDaysAgo: 4 },
  { id: "i7", title: "Floor lamp", image: "/images/items/lamp.webp", category: "home", wants: "Novels", owner: users.ayesha, featured: true, popularity: 35, listedDaysAgo: 0 },
  { id: "i8", title: "Match football", image: "/images/items/football.webp", category: "sports", wants: "Backpack", owner: users.hossain, popularity: 58, listedDaysAgo: 5 },
  { id: "i9", title: "Wireless keyboard", image: "/images/items/keyboard.webp", category: "electronics", wants: "Headphones", owner: users.tanvir, featured: true, popularity: 49, listedDaysAgo: 1 },
  { id: "i10", title: "Portable speaker", image: "/images/items/speaker.webp", category: "music", wants: "Guitar strings + capo", owner: users.rafi, popularity: 76, listedDaysAgo: 8 },
  { id: "i11", title: "Wooden stool", image: "/images/items/stool.webp", category: "home", wants: "House plant", owner: users.nusrat, featured: true, popularity: 22, listedDaysAgo: 2 },
  { id: "i12", title: "Smartwatch", image: "/images/items/watch.webp", category: "electronics", wants: "Game console", owner: users.ayesha, popularity: 83, listedDaysAgo: 7 },
  { id: "i13", title: "Succulent in ceramic pot", image: "/images/items/plant.webp", category: "home", wants: "Wooden stool", owner: users.manik, popularity: 31, listedDaysAgo: 1 },
  { id: "i14", title: "Hiking backpack", image: "/images/items/backpack.webp", category: "sports", wants: "Running shoes", owner: users.hossain, featured: true, popularity: 67, listedDaysAgo: 3 },
];

/** The 3-person ring shown in the hero (MASTER.md §1 example). Each person gives `gives` to the next; the last gives to the first. */
export const heroRing = [
  { user: users.manik, gives: { title: "Camera", image: "https://assets.lummi.ai/assets/QmP9PGGPtQgAdVkgpg9SM32ko7ntJFFawY6ASS6x3cMH8K?auto=format&w=1500" } },
  { user: users.puspita, gives: { title: "Guitar", image: "https://assets.lummi.ai/assets/QmYZ7ENStx5o586mP6CawUXKq7uYFhzGkF5JUUoCTUshXv?auto=format&w=1500" } },
  { user: users.hossain, gives: { title: "Bicycle", image: "https://assets.lummi.ai/assets/QmeVUB6UGQippUt7Qf5cp1Gr3LTDJuYPKBQrzqCUPrnPsV?auto=format&w=1500" } },
] as const;

/** The 5-person chain in the "Chains scale" section. Each person gives `gives` to the next. */
export const longChain = [
  { user: users.rafi, gives: { title: "Headphones", image: "/images/items/headphones.webp" } },
  { user: users.tanvir, gives: { title: "Keyboard", image: "/images/items/keyboard.webp" } },
  { user: users.ayesha, gives: { title: "Smartwatch", image: "/images/items/watch.webp" } },
  { user: users.sabbir, gives: { title: "Console", image: "/images/items/console.webp" } },
  { user: users.nusrat, gives: { title: "Speaker", image: "/images/items/speaker.webp" } },
] as const;
