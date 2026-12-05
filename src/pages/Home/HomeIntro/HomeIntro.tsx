import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router";
import portraitUrl from "../../../assets/images/brand/portrait-black.webp";
import iconPatternUrl from "../../../assets/images/profile-card/iconpattern.png";
import ProfileCard from "../../../components/ProfileCard/ProfileCard";
import { ROUTES } from "../../../config/navigation";
import styles from "./HomeIntro.module.css";
import { CARD_SIZE, DESKTOP_MIN_WIDTH, cardPlacement } from "./introLayout";
import { PROFILE } from "./profile";
import { RoleGroup } from "./RoleGroup/RoleGroup";
import { ROLE_GROUPS } from "./roles";

gsap.registerPlugin(ScrollTrigger);

interface HomeIntroProps {
  /**
   * Scroll distance (in screen heights) at the start of the pinned sequence
   * during which nothing moves here, while the showcase wall opens over it.
   */
  leadIn?: number;
}

/** Desktop: scroll distance of the pinned sequence, in viewport heights. */
const DESKTOP_SCROLL_LENGTH = 3.2;
/** Desktop timeline positions (timeline seconds map onto the scroll distance). */
const TRANSFORM_DURATION = 1.2;
const GROUP_START = 1.0;
const GROUP_STAGGER = 0.95;
/** Tablet / mobile: scroll distance (viewport heights) over which the card shrinks while pinned. */
const COMPACT_TRANSFORM_LENGTH = 1;

const parts = (group: HTMLElement, name: string) =>
  group.querySelectorAll<HTMLElement>(`[data-part="${name}"]`);

/** Hides every part of a role group, ready to be revealed. */
const hideGroup = (group: HTMLElement) => {
  gsap.set(
    [
      parts(group, "number"),
      parts(group, "title"),
      parts(group, "accent"),
      parts(group, "skill"),
    ],
    {
      autoAlpha: 0,
      y: 24,
    },
  );
  gsap.set(parts(group, "rule"), { autoAlpha: 0, scaleY: 0 });
};

/** Adds one group's reveal to a timeline: number → title → accent → rule → skills one by one. */
const revealGroup = (
  timeline: gsap.core.Timeline,
  group: HTMLElement,
  at: number,
) =>
  timeline
    .to(parts(group, "number"), { autoAlpha: 1, y: 0, duration: 0.3 }, at)
    .to(parts(group, "title"), { autoAlpha: 1, y: 0, duration: 0.35 }, at + 0.1)
    .to(
      parts(group, "accent"),
      { autoAlpha: 1, y: 0, duration: 0.35 },
      at + 0.2,
    )
    .to(
      parts(group, "rule"),
      { autoAlpha: 1, scaleY: 1, duration: 0.35, ease: "power2.inOut" },
      at + 0.32,
    )
    .to(
      parts(group, "skill"),
      { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.08 },
      at + 0.42,
    );

/** Header height in px (the fixed site header's `--site-header-h`). */
const headerHeight = (element: HTMLElement) =>
  parseFloat(getComputedStyle(element).getPropertyValue("--site-header-h")) ||
  0;

/**
 * Home intro: Reem's profile card (React Bits Profile Card), uncovered by the
 * showcase wall's iris, followed by the four professional roles.
 *
 * Desktop (≥ 1200px): the section is pinned; scrolling settles the card from
 * its large opening size into the centre of the composition while the four
 * role groups appear around it one after another.
 *
 * Tablet / mobile: the card stage (one screen tall) is pinned while the card
 * shrinks towards the top; the groups follow below it in two columns (tablet)
 * or one (mobile), sliding up beneath the card and revealing in order. Nothing
 * ever sits on the card.
 *
 * Every stage is scrubbed by the scroll position and reverses when scrolling
 * back. Reduced motion: no pinning or scrubbing — the final layout is shown.
 */
export function HomeIntro({ leadIn = 0 }: HomeIntroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const stage = section.querySelector<HTMLElement>('[data-intro="stage"]');
    const card = section.querySelector<HTMLElement>('[data-intro="card"]');
    const glow = section.querySelector('[data-intro="glow"]');
    const groups = gsap.utils.toArray<HTMLElement>(
      "[data-role-group]",
      section,
    );
    if (!stage || !card || !glow) return;

    const state = { progress: 0 };
    /** Places the card for the current progress (0 = opening size, 1 = settled). */
    const placeCard = () => {
      const width = stage.clientWidth;
      const height = window.innerHeight;
      const placement = cardPlacement(width, height, headerHeight(section));
      const t = state.progress;
      const scale =
        placement.start.scale +
        (placement.end.scale - placement.start.scale) * t;
      const centerY =
        placement.start.centerY +
        (placement.end.centerY - placement.start.centerY) * t;
      gsap.set(card, { y: centerY - CARD_SIZE.height / 2, scale });
      // Tablet / mobile: where the settled card ends, so the roles can start just below it.
      section.style.setProperty(
        "--card-end-bottom",
        `${placement.end.centerY + (CARD_SIZE.height * placement.end.scale) / 2}px`,
      );
    };
    // Re-place before ScrollTrigger measures (the roles' position depends on --card-end-bottom).
    ScrollTrigger.addEventListener("refreshInit", placeCard);

    const mm = gsap.matchMedia();
    mm.add(
      {
        desktop: `(min-width: ${DESKTOP_MIN_WIDTH}px)`,
        // matchMedia only runs this when a condition matches, so tablet/mobile needs its own.
        compact: `(max-width: ${DESKTOP_MIN_WIDTH - 0.02}px)`,
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { desktop, reduce } = context.conditions ?? {};

        if (reduce) {
          state.progress = 1;
          placeCard();
          gsap.set(glow, { opacity: 0 });
          return;
        }

        state.progress = 0;
        placeCard();
        groups.forEach(hideGroup);

        if (desktop) {
          const timeline = gsap.timeline({
            defaults: { ease: "power2.out" },
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () =>
                `+=${window.innerHeight * (DESKTOP_SCROLL_LENGTH + leadIn)}`,
              pin: true,
              // Lenis already smooths the scroll, so the timeline follows it directly.
              scrub: true,
              invalidateOnRefresh: true,
              // A refresh restores the timeline silently (no onUpdate), so re-place the card here too.
              onRefresh: placeCard,
            },
          });
          // The card settles into the composition; its glow fades.
          timeline
            .to(
              state,
              {
                progress: 1,
                duration: TRANSFORM_DURATION,
                ease: "power1.inOut",
                onUpdate: placeCard,
              },
              0,
            )
            .to(
              glow,
              { opacity: 0, duration: TRANSFORM_DURATION, ease: "none" },
              0,
            );
          // The groups in order.
          groups.forEach((group, index) => {
            revealGroup(timeline, group, GROUP_START + index * GROUP_STAGGER);
          });
          // Hold the finished layout briefly before the page scrolls on.
          timeline.to({}, { duration: 0.35 });
          // Lead-in: the sequence waits while the wall opens (same scroll speed for the sequence itself).
          if (leadIn > 0)
            timeline.shiftChildren(
              (timeline.duration() * leadIn) / DESKTOP_SCROLL_LENGTH,
              true,
            );
          return;
        }

        // Tablet / mobile: pin only the card stage while the card transforms.
        const compact = gsap
          .timeline({
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: () =>
                `+=${window.innerHeight * (COMPACT_TRANSFORM_LENGTH + leadIn)}`,
              pin: true,
              scrub: true,
              invalidateOnRefresh: true,
              onRefresh: placeCard,
            },
          })
          .to(
            state,
            { progress: 1, ease: "power1.inOut", onUpdate: placeCard },
            0,
          )
          .to(glow, { opacity: 0, ease: "none" }, 0);
        if (leadIn > 0)
          compact.shiftChildren(
            (compact.duration() * leadIn) / COMPACT_TRANSFORM_LENGTH,
            true,
          );

        // Each group reveals as it scrolls into view; in two columns the right-hand
        // group starts a little later so the order 01 → 02 → 03 → 04 is kept.
        groups.forEach((group, index) => {
          const twoColumns = window.matchMedia("(min-width: 768px)").matches;
          const later = twoColumns && index % 2 === 1 ? 8 : 0;
          const timeline = gsap.timeline({
            defaults: { ease: "power2.out" },
            scrollTrigger: {
              trigger: group,
              // clamp() keeps both points within the page, so the last group always completes.
              start: () => `clamp(top ${92 - later}%)`,
              end: () => `clamp(top ${52 - later}%)`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
          revealGroup(timeline, group, 0);
        });
      },
    );

    // Orientation changes resize the viewport: re-measure every trigger afterwards.
    const onOrientation = () => ScrollTrigger.refresh();
    window.addEventListener("orientationchange", onOrientation);

    return () => {
      window.removeEventListener("orientationchange", onOrientation);
      ScrollTrigger.removeEventListener("refreshInit", placeCard);
      mm.revert();
    };
  }, [leadIn]);

  return (
    <section
      ref={sectionRef}
      className={styles.intro}
      aria-labelledby="home-intro-title"
    >
      <div className={styles.backdrop} aria-hidden="true" />

      <div className={styles.stage} data-intro="stage">
        <div className={styles.glow} data-intro="glow" aria-hidden="true" />
        <div className={styles.card} data-intro="card">
          <ProfileCard
            avatarUrl={portraitUrl}
            miniAvatarUrl={portraitUrl}
            iconUrl={iconPatternUrl}
            name={PROFILE.name}
            title={PROFILE.title}
            handle={PROFILE.handle}
            status={PROFILE.status}
            statusColor="var(--color-signal)"
            contactText="Contact"
            onContactClick={() => void navigate(ROUTES.contact)}
            theme="dark"
            backdropColor="#272b33"
          />
        </div>
      </div>

      <h1 id="home-intro-title" className="visually-hidden">
        {`${PROFILE.name} — ${PROFILE.title}`}
      </h1>

      <div className={`${styles.roles} ${styles.artboard}`} data-intro="roles">
        {ROLE_GROUPS.map((role) => (
          <RoleGroup key={role.number} role={role} />
        ))}
      </div>
    </section>
  );
}
