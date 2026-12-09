import { TAG_ICON_PATHS, TAG_ICON_VIEW_BOX } from "@/lib/tag-icon-paths";
import {
  tagIconFallbackLabel,
  tagIconName,
  type TagIconInput,
} from "@/lib/tag-icons";

type Props = {
  tag: TagIconInput;
  /** Rendered box in px — 12–14 for chips, 20 for nav rows. */
  size?: number;
  className?: string;
};

/**
 * Icon for a tag, picked automatically from its text (or its manual override).
 *
 * Drawn as inline SVG rather than the Material Symbols web font so tags keep
 * their icon offline. Tags with no keyword match get a first-letter badge.
 */
export function TagIcon({ tag, size = 14, className = "" }: Props) {
  const name = tagIconName(tag);
  const path = name ? TAG_ICON_PATHS[name] : undefined;

  if (!path) {
    return (
      <span
        aria-hidden
        className={`inline-flex shrink-0 items-center justify-center rounded-[3px] border border-current font-bold leading-none ${className}`}
        style={{
          width: size,
          height: size,
          fontSize: Math.round(size * 0.62),
        }}
      >
        {tagIconFallbackLabel(tag.name)}
      </span>
    );
  }

  return (
    <svg
      aria-hidden
      viewBox={TAG_ICON_VIEW_BOX}
      width={size}
      height={size}
      fill="currentColor"
      className={`inline-block shrink-0 ${className}`}
    >
      <path d={path} />
    </svg>
  );
}
