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
  leadIn?: number;
}

const DESKTOP_SCROLL_LENGTH = 3.2;
const TRANSFORM_DURATION = 1.2;
const GROUP_START = 1.0;
const GROUP_STAGGER = 0.95;
const COMPACT_TRANSFORM_LENGTH = 1;

const parts = (group: HTMLElement, name: string) =>
  group.querySelectorAll<HTMLElement>(`[data-part="${name}"]`);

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

const headerHeight = (element: HTMLElement) =>
  parseFloat(getComputedStyle(element).getPropertyValue("--site-header-h")) ||
  0;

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
      section.style.setProperty(
        "--card-end-bottom",
        `${placement.end.centerY + (CARD_SIZE.height * placement.end.scale) / 2}px`,
      );
    };
    ScrollTrigger.addEventListener("refreshInit", placeCard);

    const mm = gsap.matchMedia();
    mm.add(
      {
        desktop: `(min-width: ${DESKTOP_MIN_WIDTH}px)`,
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
              scrub: true,
              invalidateOnRefresh: true,
              onRefresh: placeCard,
            },
          });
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
          groups.forEach((group, index) => {
            revealGroup(timeline, group, GROUP_START + index * GROUP_STAGGER);
          });
          timeline.to({}, { duration: 0.35 });
          if (leadIn > 0)
            timeline.shiftChildren(
              (timeline.duration() * leadIn) / DESKTOP_SCROLL_LENGTH,
              true,
            );
          return;
        }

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

        groups.forEach((group, index) => {
          const twoColumns = window.matchMedia("(min-width: 768px)").matches;
          const later = twoColumns && index % 2 === 1 ? 8 : 0;
          const timeline = gsap.timeline({
            defaults: { ease: "power2.out" },
            scrollTrigger: {
              trigger: group,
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
