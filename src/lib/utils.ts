import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge our custom type scale (globals.css), otherwise it treats
// `text-title1` and `text-text` as conflicting colours and drops one of them.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "hero",
            "display",
            "headline",
            "title1",
            "title2",
            "title3",
            "body",
            "body-strong",
            "callout",
            "subhead",
            "subhead-strong",
            "caption",
            "label",
            "micro",
            "code",
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
