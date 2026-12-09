/**
 * Offline keyword matching from a tag's text to a Material Symbols icon name.
 *
 * Runs locally with no network, no API key and no model: a curated keyword
 * dictionary plus light normalization (diacritics, plurals, phrases). Every
 * icon listed here must exist in `lib/tag-icon-paths.ts` so it can be drawn as
 * inline SVG; `npm run icons:generate` keeps the two in sync.
 *
 * When nothing matches, callers fall back to a first-letter badge.
 */

/**
 * icon name -> keywords that should resolve to it.
 *
 * Keywords are matched against normalized tag text (whole phrase, then single
 * words, then prefixes). List singular forms; plurals are derived. When two
 * icons claim the same keyword, the one declared first here wins.
 */
export const TAG_ICON_KEYWORDS: Record<string, readonly string[]> = {
  // —— Food & drink ——
  cooking: ["cooking", "cook", "recipe", "kitchen", "chef", "homemade", "meal prep", "cuisine"],
  restaurant: ["food", "foodie", "eat", "eats", "dining", "restaurant", "meal", "dinner", "lunch", "street food", "takeout"],
  local_pizza: ["pizza", "italian"],
  ramen_dining: ["ramen", "noodle", "asian", "soup", "pho", "thai", "chinese"],
  lunch_dining: ["burger", "sandwich", "fast food", "snack", "wrap", "pasta", "spaghetti"],
  bakery_dining: ["bakery", "baking", "bake", "bread", "pastry", "croissant"],
  cake: ["cake", "dessert", "sweet", "mithai", "chocolate", "ice cream"],
  local_cafe: ["coffee", "cafe", "tea", "chai", "espresso", "brunch", "breakfast"],
  local_bar: ["cocktail", "drink", "bar", "wine", "beer", "alcohol", "mocktail"],
  nutrition: ["healthy", "nutrition", "diet", "vegan", "vegetarian", "salad", "protein", "keto"],
  shopping_cart: ["grocery", "groceries", "supermarket", "pantry"],

  // —— Watching & listening ——
  movie: ["movie", "film", "cinema", "bollywood", "hollywood", "trailer"],
  smart_display: ["youtube", "video", "reel", "short", "clip", "vlog", "watch later"],
  tv: ["tv", "series", "show", "netflix", "streaming", "anime", "documentary"],
  music_note: ["music", "song", "playlist", "spotify", "audio", "album", "concert"],
  podcasts: ["podcast", "radio", "interview", "talk"],
  sports_esports: ["gaming", "game", "gamer", "videogame", "playstation", "xbox", "nintendo"],

  // —— Reading & learning ——
  menu_book: ["book", "reading", "read", "novel", "literature", "library", "author"],
  newspaper: ["news", "article", "blog", "journalism", "magazine", "newsletter", "essay"],
  school: ["school", "study", "learning", "learn", "education", "course", "college", "exam", "class"],
  psychology: ["ai", "ml", "machine learning", "llm", "chatgpt", "mind", "psychology", "brain", "mental health"],
  translate: ["language", "english", "hindi", "translation", "vocabulary", "grammar"],
  science: ["science", "chemistry", "physics", "biology", "experiment", "research"],
  rocket_launch: ["space", "startup", "rocket", "astronomy", "launch"],
  history_edu: ["history", "historical", "heritage", "mythology"],

  // —— Making & working ——
  code: ["code", "coding", "programming", "dev", "development", "software", "engineering", "github", "webdev"],
  computer: ["laptop", "computer", "pc", "desktop", "setup", "workstation"],
  smartphone: ["phone", "mobile", "app", "android", "ios", "iphone", "gadget"],
  memory: ["tech", "technology", "hardware", "electronics", "chip", "gear"],
  palette: ["design", "art", "aesthetic", "colour", "color", "painting", "illustration", "ui", "ux", "drawing", "sketch"],
  photo_camera: ["photography", "photo", "camera", "picture", "portrait", "lightroom"],
  handyman: ["diy", "tool", "repair", "fix", "woodworking", "craft"],
  construction: ["renovation", "construction", "building", "architecture"],
  work: ["work", "job", "career", "office", "business", "freelance", "meeting"],
  checklist: ["todo", "task", "productivity", "checklist", "list", "planner", "organize", "organise"],
  lightbulb: ["idea", "inspiration", "tip", "hack", "tutorial", "how to", "howto", "guide", "learnings"],

  // —— Money ——
  savings: ["money", "finance", "saving", "budget", "budgeting", "salary", "tax"],
  trending_up: ["investing", "investment", "stock", "trading", "crypto", "market", "mutual fund"],
  shopping_bag: ["shopping", "shop", "buy", "haul", "amazon", "wishlist"],
  sell: ["deal", "sale", "offer", "discount", "coupon"],

  // —— Moving the body ——
  fitness_center: ["gym", "fitness", "workout", "exercise", "training", "lifting", "muscle", "strength"],
  self_improvement: ["yoga", "meditation", "mindfulness", "wellness", "breathwork", "pilates", "stretch"],
  directions_run: ["running", "run", "marathon", "cardio", "jogging", "steps"],
  directions_bike: ["cycling", "bike", "bicycle", "cycle", "ride"],
  hiking: ["hiking", "trek", "trekking", "camping", "outdoor", "backpacking"],
  pool: ["swimming", "swim", "pool"],
  sports_soccer: ["football", "soccer", "sport", "fifa"],
  sports_cricket: ["cricket", "ipl"],
  sports_basketball: ["basketball", "nba"],

  // —— Going places ——
  flight: ["travel", "flight", "trip", "vacation", "holiday", "airport", "abroad", "itinerary"],
  hotel: ["hotel", "stay", "resort", "airbnb", "homestay"],
  luggage: ["packing", "suitcase", "luggage"],
  map: ["map", "direction", "place", "neighbourhood", "neighborhood", "city"],
  beach_access: ["beach", "goa", "island", "summer", "surf"],
  landscape: ["mountain", "hill", "himalaya", "valley", "landscape", "nature", "wildlife"],
  explore: ["explore", "discover", "adventure", "wander", "bucket list"],
  directions_car: ["car", "auto", "automotive", "driving", "road trip", "ev"],
  train: ["train", "metro", "transit", "railway", "irctc"],

  // —— Home & people ——
  home: ["home", "house", "household", "living", "apartment", "flat"],
  chair: ["furniture", "interior", "decor", "home decor", "decoration", "styling"],
  cleaning_services: ["cleaning", "clean", "chore", "laundry", "declutter"],
  potted_plant: ["plant", "garden", "gardening", "greenery", "indoor plant"],
  local_florist: ["flower", "floral", "bouquet", "bloom"],
  pets: ["pet", "dog", "cat", "animal", "puppy", "kitten"],
  child_care: ["kid", "baby", "child", "children", "parenting", "toddler", "nursery"],
  checkroom: ["fashion", "outfit", "clothes", "clothing", "style", "wardrobe", "saree", "shoe"],
  spa: ["beauty", "skincare", "skin", "selfcare", "self care", "makeup", "spa", "relax"],
  content_cut: ["hair", "haircut", "hairstyle", "salon", "barber"],
  medical_services: ["health", "medical", "doctor", "medicine", "hospital", "clinic", "healthcare", "dental"],
  groups: ["friend", "family", "people", "community", "social", "team"],
  favorite: ["love", "romance", "relationship", "couple", "dating", "wedding", "anniversary"],
  celebration: ["party", "celebration", "festival", "diwali", "holi", "new year", "birthday"],
  redeem: ["gift", "present", "registry"],
  temple_hindu: ["temple", "spiritual", "religion", "pooja", "puja", "devotional", "bhajan", "mantra"],
  calendar_month: ["event", "calendar", "planning", "schedule", "agenda", "weekly"],
  mood: ["funny", "fun", "meme", "humour", "humor", "comedy", "lol", "joke"],
  nightlife: ["nightlife", "club", "clubbing", "pub"],
  public: ["world", "global", "geography", "international", "politics", "environment", "climate"],
};

/** Icon used by the sidebar/manage UI when a tag has no match at all. */
export const GENERIC_TAG_ICON = "label";

function stripLatinDiacritics(input: string) {
  // Only Latin combining marks — leaves Devanagari and other scripts intact.
  return input.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** Lowercase, de-accent and reduce to space-separated words. */
export function normalizeTagText(input: string) {
  return stripLatinDiacritics(input)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/** Crude English singularizer — enough for tag names like "Recipes". */
function singularize(word: string) {
  if (word.length < 4) return word;
  if (word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (/(ch|sh|s|x|z)es$/.test(word)) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

type Alias = { alias: string; icon: string; words: number };

const ALIASES: Alias[] = (() => {
  const seen = new Set<string>();
  const list: Alias[] = [];
  for (const [icon, keywords] of Object.entries(TAG_ICON_KEYWORDS)) {
    for (const keyword of keywords) {
      const alias = normalizeTagText(keyword);
      if (!alias || seen.has(alias)) continue;
      seen.add(alias);
      list.push({ alias, icon, words: alias.split(" ").length });
    }
  }
  // Longest aliases first so "street food" beats "food" and "ice cream" beats
  // "cream"; stable within a length so results stay deterministic.
  return list.sort((a, b) => b.alias.length - a.alias.length);
})();

const ALIAS_BY_TEXT = new Map(ALIASES.map((a) => [a.alias, a.icon]));

function lookupExact(text: string) {
  return ALIAS_BY_TEXT.get(text) ?? ALIAS_BY_TEXT.get(singularize(text)) ?? null;
}

/**
 * Best-effort icon for a tag's text. Returns `null` when nothing matches so the
 * caller can render a first-letter badge instead.
 *
 * Match order: whole phrase, multi-word keyword inside the phrase, single word,
 * then a prefix match (handles "recipe ideas", "travelling", "bookshelf").
 */
export function resolveTagIcon(...texts: (string | null | undefined)[]): string | null {
  for (const text of texts) {
    if (!text) continue;
    const normalized = normalizeTagText(text);
    if (!normalized) continue;

    const exact = lookupExact(normalized);
    if (exact) return exact;

    const words = normalized.split(" ");

    // Multi-word keywords contained in the tag ("weekend road trip").
    for (const { alias, icon, words: aliasWords } of ALIASES) {
      if (aliasWords < 2) continue;
      if (normalized === alias || normalized.includes(` ${alias} `)) return icon;
      if (normalized.startsWith(`${alias} `) || normalized.endsWith(` ${alias}`)) {
        return icon;
      }
    }

    // Single words, left to right: the head word of a tag usually carries the
    // meaning ("Gift Ideas" -> gift, "Design Inspiration" -> design).
    for (const word of words) {
      const hit = lookupExact(word);
      if (hit) return hit;
    }

    // Prefix match for compounds and inflections ("bookshelf", "travelling").
    for (const word of words) {
      if (word.length < 4) continue;
      const stem = singularize(word);
      for (const { alias, icon } of ALIASES) {
        if (alias.length < 4 || alias.includes(" ")) continue;
        if (word.startsWith(alias) || alias.startsWith(stem)) return icon;
      }
    }
  }

  return null;
}

export type TagIconInput = {
  name: string;
  slug?: string | null;
  /** Manual override picked in Manage tags; `null` means "auto". */
  icon?: string | null;
};

/** The icon a tag should render with: manual override first, else auto match. */
export function tagIconName(tag: TagIconInput): string | null {
  const override = tag.icon?.trim();
  if (override) return override;
  return resolveTagIcon(tag.name, tag.slug);
}

/** Letters shown in the fallback badge when no icon matches. */
export function tagIconFallbackLabel(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return "#";
  // Grapheme-aware so Devanagari / emoji tag names keep a sane first glyph.
  const [first] = Array.from(trimmed);
  return first.toUpperCase();
}

/** Icon names offered in the Manage tags override picker. */
export const TAG_ICON_CHOICES: readonly string[] = [
  GENERIC_TAG_ICON,
  ...Object.keys(TAG_ICON_KEYWORDS),
];
