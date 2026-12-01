import { BookOpen, Dumbbell, Guitar, Laptop, Sofa } from "lucide-react";

import { categories, type ItemCategory } from "@/constant/mock-items";
import type { Translate } from "@/lib/onboarding";
import type { Option } from "./OptionGroup";

const icons = { electronics: Laptop, books: BookOpen, sports: Dumbbell, music: Guitar, home: Sofa } as const;

/** Item categories as option cards. `ct` = a `common` translator (labels: `common.categories.<value>`). */
export function categoryOptions(ct: Translate): Option<ItemCategory>[] {
  return categories
    .filter((c): c is ItemCategory => c !== "all")
    .map((value) => ({ value, label: ct(`categories.${value}`), icon: icons[value] }));
}
