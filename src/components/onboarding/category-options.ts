import { BookOpen, Dumbbell, Guitar, Laptop, Sofa } from "lucide-react";

import { categories, type ItemCategory } from "@/constant/mock-items";
import type { Option } from "./OptionGroup";

const icons = { electronics: Laptop, books: BookOpen, sports: Dumbbell, music: Guitar, home: Sofa } as const;

/** Item categories as option cards (labels come from mock-items). */
export const categoryOptions: Option<ItemCategory>[] = categories
  .filter((c): c is { value: ItemCategory; label: string } => c.value !== "all")
  .map((c) => ({ value: c.value, label: c.label, icon: icons[c.value] }));
