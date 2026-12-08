import type { ReactNode } from "react";
import styles from "./Heading.module.css";

interface RevealHeadingProps {
  id: string;
  lines: ReactNode[];
  accent?: number[];
  level?: "h1" | "h2";
  size?: "lg" | "md";
  reveal?: "line" | "intro";
}

export function RevealHeading({
  id,
  lines,
  accent = [],
  level = "h2",
  size = "lg",
  reveal = "line",
}: RevealHeadingProps) {
  const Tag = level;
  return (
    <Tag
      id={id}
      className={`${styles.heading} ${size === "md" ? styles.headingMd : ""}`}
    >
      {lines.map((line, index) => (
        <span key={index} className={styles.mask}>
          <span
            className={`${styles.line} ${accent.includes(index) ? "text-accent" : ""}`}
            {...(reveal === "line"
              ? { "data-reveal": "line" }
              : { "data-intro": "line" })}
          >
            {line}
          </span>
          {index < lines.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
