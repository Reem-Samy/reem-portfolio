import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import styles from "./CustomCursor.module.css";

const ENABLE_QUERY =
  "(hover: hover) and (pointer: fine) and (min-width: 881px) and (prefers-reduced-motion: no-preference) and (forced-colors: none)";

const FOLLOW = 0.5;
const INTERACTIVE =
  'a, button, [role="button"], label, summary, select, [data-cursor]';
const TEXT_FIELDS = 'input, textarea, [contenteditable="true"]';

const STAR =
  "M0 -49L3.3 -7.9L26.9 -26.9L7.9 -3.3L49 0L7.9 3.3L26.9 26.9L3.3 7.9L0 49L-3.3 7.9L-26.9 26.9L-7.9 3.3L-49 0L-7.9 -3.3L-26.9 -26.9L-3.3 -7.9Z";

type CursorMode = "default" | "hover" | "label" | "text";

interface CursorState {
  mode: CursorMode;
  label: string;
}

const DEFAULT_STATE: CursorState = { mode: "default", label: "" };

interface StoredState extends CursorState {
  path: string;
}

function stateFor(target: Element | null): CursorState {
  if (!target) return DEFAULT_STATE;
  if (target.closest(TEXT_FIELDS)) return { mode: "text", label: "" };
  const labelled = target.closest<HTMLElement>("[data-cursor]");
  if (labelled?.dataset.cursor) {
    return {
      mode: "label",
      label: labelled.dataset.cursorLabel ?? labelled.dataset.cursor,
    };
  }
  if (target.closest(INTERACTIVE)) return { mode: "hover", label: "" };
  return DEFAULT_STATE;
}

export function CustomCursor() {
  const [enabled, setEnabled] = useState(
    () => window.matchMedia(ENABLE_QUERY).matches,
  );
  const [stored, setStored] = useState<StoredState>({
    ...DEFAULT_STATE,
    path: "",
  });
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const state: CursorState = stored.path === pathname ? stored : DEFAULT_STATE;

  useEffect(() => {
    const query = window.matchMedia(ENABLE_QUERY);
    const onChange = () => setEnabled(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!enabled || !root) return;

    const html = document.documentElement;
    html.classList.add("has-custom-cursor");

    const target = { x: -100, y: -100 };
    const current = { x: -100, y: -100 };
    let hasPosition = false;
    let frame = 0;

    const resolve = () => {
      frame = 0;
      const path = window.location.pathname;
      setStored((previous) => {
        const next = stateFor(document.elementFromPoint(target.x, target.y));
        return previous.path === path &&
          previous.mode === next.mode &&
          previous.label === next.label
          ? previous
          : { ...next, path };
      });
    };
    const scheduleResolve = () => {
      if (!frame && hasPosition) frame = requestAnimationFrame(resolve);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target.x = event.clientX;
      target.y = event.clientY;
      if (!hasPosition) {
        hasPosition = true;
        current.x = target.x;
        current.y = target.y;
      }
      setVisible(true);
      scheduleResolve();
    };
    const onPointerDown = (event: PointerEvent) =>
      event.pointerType === "mouse" && setPressed(true);
    const onPointerUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    const tick = () => {
      const ratio = Math.min(1, FOLLOW * gsap.ticker.deltaRatio(60));
      current.x += (target.x - current.x) * ratio;
      current.y += (target.y - current.y) * ratio;
      root.style.translate = `${current.x}px ${current.y}px`;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("scroll", scheduleResolve, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    gsap.ticker.add(tick);

    return () => {
      html.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("scroll", scheduleResolve);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      gsap.ticker.remove(tick);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={rootRef}
      className={styles.cursor}
      data-mode={state.mode}
      data-pressed={pressed || undefined}
      data-visible={visible || undefined}
      aria-hidden="true"
    >
      <svg className={styles.star} viewBox="-50 -50 100 100">
        <path d={STAR} />
      </svg>
      <span className={styles.label}>
        <span className={styles.labelText}>{state.label}</span>
      </span>
    </div>
  );
}
