/**
 * Checks the automatic tag → icon matching.
 *
 *   npx tsx scripts/verify-tag-icons.ts
 *
 * Needs no database, network or API key — `resolveTagIcon` is a pure function.
 */
import { TAG_ICON_PATHS } from "../lib/tag-icon-paths";
import {
  GENERIC_TAG_ICON,
  TAG_ICON_KEYWORDS,
  resolveTagIcon,
} from "../lib/tag-icons";

/** [tag text, expected icon] — null means "fall back to a letter badge". */
const CASES: [string, string | null][] = [
  ["Recipes", "cooking"],
  ["Recipe", "cooking"],
  ["Cooking", "cooking"],
  ["Food", "restaurant"],
  ["Street Food", "restaurant"],
  ["Pasta", "lunch_dining"],
  ["Pizza Night", "local_pizza"],
  ["Desserts", "cake"],
  ["Coffee", "local_cafe"],
  ["Movies", "movie"],
  ["Films", "movie"],
  ["Reels", "smart_display"],
  ["Music", "music_note"],
  ["Books", "menu_book"],
  ["Bookshelf", "menu_book"],
  ["Gaming", "sports_esports"],
  ["Travel", "flight"],
  ["Road Trips", "directions_car"],
  ["Beaches", "beach_access"],
  ["Mountains", "landscape"],
  ["Workout", "fitness_center"],
  ["Yoga", "self_improvement"],
  ["Running", "directions_run"],
  ["Cricket", "sports_cricket"],
  ["Home Decor", "chair"],
  ["Gardening", "potted_plant"],
  ["Pets", "pets"],
  ["Kids", "child_care"],
  ["Fashion", "checkroom"],
  ["Skincare", "spa"],
  ["Health", "medical_services"],
  ["Personal Finance", "savings"],
  ["Shopping", "shopping_bag"],
  ["Tech", "memory"],
  ["Coding", "code"],
  ["AI", "psychology"],
  ["Funny", "mood"],
  ["Memes", "mood"],
  ["Wedding Ideas", "favorite"],
  ["Diwali", "celebration"],
  ["Gift Ideas", "redeem"],
  ["Weekend Plans", "calendar_month"],
  ["DIY", "handyman"],
  ["Design Inspiration", "palette"],
  ["Photography", "photo_camera"],
  // No sensible match → first-letter badge.
  ["Zzz", null],
  ["परिवार", null],
  ["Random Stuff", null],
];

let failures = 0;

for (const [text, expected] of CASES) {
  const actual = resolveTagIcon(text);
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(
    `${ok ? "ok  " : "FAIL"} ${text.padEnd(22)} -> ${actual ?? "(letter badge)"}${
      ok ? "" : `   expected ${expected ?? "(letter badge)"}`
    }`,
  );
}

const missingArt = [GENERIC_TAG_ICON, ...Object.keys(TAG_ICON_KEYWORDS)].filter(
  (name) => !(name in TAG_ICON_PATHS),
);
if (missingArt.length > 0) {
  failures++;
  console.log(
    `FAIL missing SVG paths (run scripts/generate-tag-icon-paths.ts): ${missingArt.join(", ")}`,
  );
}

console.log(
  `\n${CASES.length - failures}/${CASES.length} cases matched · ${Object.keys(TAG_ICON_PATHS).length} icons bundled`,
);

if (failures > 0) process.exit(1);
