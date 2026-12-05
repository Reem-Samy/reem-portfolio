import type { ReactNode } from "react";
import { Link } from "react-router";
import styles from "./Button.module.css";

type ButtonVariant = "primary" | "outline";
type ButtonIcon = "arrow" | "download" | "none";

type ButtonProps = {
  children: ReactNode;
  className?: string;
  /** `primary`: solid brand orange with dark text. `outline`: light hairline frame that fills white on hover. */
  variant?: ButtonVariant;
  /** Trailing icon. Links default to the up-right arrow. */
  icon?: ButtonIcon;
  /** Mark an `href` as a file download (and show the download icon). */
  download?: boolean;
  /** Tooltip / extra hint. */
  title?: string;
  /** Cursor state for the custom cursor (see CustomCursor). */
  cursor?: string;
} & (
  | { /** In-app route. */ to: string; href?: never }
  | { /** File or external URL. */ href: string; to?: never }
  | {
      /** No destination: rendered as a plain button. */ to?: never;
      href?: never;
      onClick?: () => void;
    }
);

/** Up-right arrow, drawn on a 24px grid with a 1.6px stroke. */
function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M7 17 17 7M8.5 7H17v8.5" strokeLinecap="square" />
    </svg>
  );
}

/** Download arrow onto a tray. */
function DownloadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14" strokeLinecap="square" />
    </svg>
  );
}

/**
 * The site's call-to-action button (reference: decocode.cz buttons with the
 * torquestudio.es arrow swap). Square-cut, uppercase label, and an icon that
 * slides out to the top right while its copy slides in from the bottom left
 * on hover or keyboard focus. Lengths are in `em`, so the button scales with
 * its font size.
 */
export function Button(props: ButtonProps) {
  const {
    children,
    className,
    variant = "primary",
    download = false,
    title,
    cursor,
  } = props;
  const icon: ButtonIcon = props.icon ?? (download ? "download" : "arrow");
  const shared = {
    className: [styles.button, className].filter(Boolean).join(" "),
    "data-variant": variant,
    "data-icon": icon,
    "data-cursor": cursor,
    title,
  };

  const Glyph = icon === "download" ? DownloadIcon : ArrowIcon;
  const content = (
    <>
      <span className={styles.label}>{children}</span>
      {icon !== "none" && (
        <span className={styles.icon} aria-hidden="true">
          <span className={styles.glyph}>
            <Glyph />
          </span>
          <span className={styles.glyph}>
            <Glyph />
          </span>
        </span>
      )}
    </>
  );

  if (props.href !== undefined) {
    const isExternal = /^https?:/.test(props.href);
    return (
      <a
        {...shared}
        href={props.href}
        download={download ? "" : undefined}
        {...(isExternal && !download
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
      >
        {content}
      </a>
    );
  }
  if (props.to !== undefined) {
    return (
      <Link {...shared} to={props.to}>
        {content}
      </Link>
    );
  }
  return (
    <button
      {...shared}
      type="button"
      onClick={"onClick" in props ? props.onClick : undefined}
    >
      {content}
    </button>
  );
}
