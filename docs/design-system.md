# Reem Portfolio — Design System

Reference for building every page consistently. The source of truth is the Figma file **Reem Samy Portfolio** (page "screens"): **Home** (`331:5`), **About** (`251:48`), **Skills & Tools** (`251:546`), and **Contact** (`251:1777`). All values come from the layers' own properties; the file has no Figma variables or text styles.

Tokens live in [`src/styles/tokens.css`](../src/styles/tokens.css), text styles in [`src/styles/typography.css`](../src/styles/typography.css), and shared helpers in [`src/styles/utilities.css`](../src/styles/utilities.css).

## Visual direction

Futuristic, night-sky purple with warm gold light. Large uppercase Space Grotesk headings where the final word glows gold, glossy purple-and-gold 3D renders as hero art, neon-style gold glows on buttons and cards, and translucent lilac or gold "glass" surfaces.

## Frame & grid

| Property | Value |
| --- | --- |
| Design frame | 1728 × 1117 (MacBook Pro 16″); Home sections are one frame tall |
| Side margins | 84px → content width 1560px (`.container`) |
| Navigation group | 1259px wide, centred (logo at x 234, CTA ends at x 1493) |
| Breakpoints | Desktop only in Figma. Proposed: mobile < 768, tablet 768–1199, desktop ≥ 1200 |

## Colour

| Role | Value | Token |
| --- | --- | --- |
| Section background | gradient `#0A0820` → `#413369` → `#473A5F` (angle varies per section) | `--gradient-section-*` |
| Contact page background | gradient `#0A0820` → `#0C0323` → `#06021A` | `--gradient-page-contact` |
| Heading text | `#F5F3FF` | `--color-text-heading` |
| Body text | `#DBD9E5` | `--color-text-body` |
| Gold highlight text | gradient `#F8FE8D` → `#ED9E56` | `--gradient-text-gold` |
| Section label | text `#F1C36C`, bar `#FBD881` + `#F89722` glow | `--color-gold-400`, `--color-gold-300` |
| Gold button | gradient `#FADE85` → `#E0A84E`, text `#140612` | `--gradient-gold-fill` |
| Electric violet | `#812AFA` (active indicator) | `--color-violet-600` |
| Lilac accent | `#D387FE` (nav pill tint, field/card borders, role text) | `--color-lilac-300` |
| Light panel | `#EBDCE6` (contact form) | `--color-panel-light` |

**Brand palette vs. Figma:** the palette Reem provided is kept as `--color-midnight-base`, `--color-deep-plum`, etc. The site's base background (`--color-bg`) is Figma's `#0A0820`, chosen by Reem over the palette's Midnight Base `#0D0821`. Deep Plum, Soft Lilac, and Golden Glow do not appear in the inspected frames.

## Typography

| Style | Font | Size / line-height / tracking | Class |
| --- | --- | --- | --- |
| Display (page hero) | Space Grotesk Bold | 96 / 1.18 / 10% | `.type-display` |
| Section heading | Space Grotesk Bold | 64 / 1.18 / 10% | `.type-heading` |
| Panel heading | Space Grotesk Bold | 60 / 1.37 / 10% | `.type-heading-panel` |
| Eyebrow label | Space Grotesk Bold, uppercase | 24 / 1.18 / 24% | `.type-eyebrow` |
| Value card title | Space Grotesk Bold | 32 / 1.8 | `.type-title-lg` |
| Card title | Space Grotesk Bold | 24 / 1.5 | `.type-title` |
| Project title | Space Grotesk Bold | 22 / 1.64 | `.type-title-sm` |
| Timeline title / field text | Space Grotesk Medium | 20 / 1.8 | `.type-subtitle` |
| Button / nav | Space Grotesk Bold | 20 / 1.18 | `.type-button`, `.type-nav` |
| Large button | Space Grotesk Bold | 24 / 1.18 | `.type-button-lg` |
| Numbers "01"–"04" | Space Grotesk Bold | 20 / 1.18 / 10% | `.type-number` |
| Intro paragraph | Montserrat Medium | 24 / 1.8 | `.type-body-xl` |
| Paragraph | Montserrat Medium | 20 / 1.8 | `.type-body` |
| List / short line | Montserrat Medium | 20 / 1.64 | `.type-body-list` |
| Card description | Montserrat Medium | 18 / 1.8 | `.type-body-sm` |
| Caption / footer | Montserrat Medium | 16 / 1.64 | `.type-caption` |
| Quote card | Montserrat Black | 32 / 1.8 | `.type-quote` |

Sizes scale fluidly down to proposed small-screen minimums (for example 96px → 44px, 64px → 36px, 20px → 16px) and reach the exact Figma size at 1728px.

## Effects

| Effect | Value | Token |
| --- | --- | --- |
| Gold button glow | 4 layered `#F89722` drop shadows + inset `#F89722` glow | `--glow-gold-button`, `--glow-gold-button-inset` |
| Violet button glow | same stack in `rgb(149 0 229)` | `--glow-violet-button` |
| Gold outline glow | `0 0 5.2px` + `0 0 5.5px #E0A84E` | `--glow-gold-outline` |
| Label bar glow | `0 0 8px #F89722` | `--glow-label-bar` |
| Gold card glow | `0 0 17.6px #E0A84E` | `--glow-gold-card` |
| Glass highlight | `inset 2px 4px 13.4px rgb(255 255 255 / 40%)` | `--highlight-glass-inset` |
| Gold button texture | grain image tiled at 307.2px, 40% opacity, `plus-lighter` blend | asset to export with the button |

## Components

| Component | Spec |
| --- | --- |
| **Navigation** | Logo 144×44 · pill 646×74, `--surface-nav`, radius 59 · links 20px Space Grotesk Bold, gap 50 · active link: white border (1px sides, 2px top/bottom), radius 37, height 30, gold glow · "LET'S TALK" gold button on the right. Home hero variant: logo + CTA only, at 84px margins |
| **Gold button** | Height 46, padding 10/28, radius 37, 1px white border, gold gradient, gold glow, text 20px `#140612`, 24px arrow icon, gap 8. Large variant (SUBMIT): padding 27/114, text 24px, 32px icon |
| **Outline button** | 1.5px `#FADE85` border, radius 34, padding 11/29, gold outline glow, text 20px `#F5F3FF` |
| **Violet outline button** | 1px white border, radius 37, padding 10/28, violet glow ("VIEW ALL PROJECTS") |
| **Section label** | 6×28 bar `#FBD881` (radius 0 9 16 0, glow) + 23px gap + eyebrow text |
| **Section heading** | 64px uppercase; last word(s) in gold gradient; optional 135px gold underline 16px below |
| **Project card** | Figma: rounded glass frame, title 22px + category 18px, 52px arrow button, side cards fanned ±20° with plum scrim. **Implemented (Reem's refinement, 2026-12-01):** frames, borders, glows and arrow removed; a portrait cover (0.6 aspect) with subtly rounded corners (5% of width, min 10px) and the name (Space Grotesk Bold, white) + category (Montserrat Medium, lilac 200) beneath, both moving and tilting together. Items away from the centre are shaded (up to 45%) |
| **Carousel indicator** | 92px bars, gap 7, radius 29; active 6px `#812AFA`/`#A05DFF`, inactive 3px `#8C8998` |
| **Gold glass card** | `--surface-gold-tint`, 0.8px `#FADE85` border, radius 14 (timeline/values) or 27 (contact links) |
| **Lilac glass card** | `--surface-lilac-tint`, 0.8px `#D387FE` border, radius 27, glass inset highlight (skill cards) |
| **Quote card** | `--surface-night-tint`, `#E0A84E` border (3px top/left, 1px right/bottom), radius 23, gold card glow |
| **Icon tile** | 100×100, `--surface-gold-tint-strong`, 0.8px `#FADE85` border, radius 14, 71px gold line icon |
| **Timeline** | Gold line with glowing dots; cards 317×354 with icon, date (20px `#FADE85`, gold underline), title, description |
| **Form field** | 972×77 (message 203), `--surface-violet-tint`, 0.8px `#D387FE` border, radius 12, 44–50px icon, placeholder 20px Space Grotesk Medium at `rgb(76 25 148 / 72%)` |
| **Contact panel** | `#EBDCE6`, 2px `#E0A84E` border, radius 70, gold panel glow + inset glow |
| **Footer CTA** | "HAVE AN IDEA?" label, "LET'S CREATE SOMETHING TOGETHER." heading, line, gold button, liquid-wave 3D render on the right |
| **Preloader** | Base background + faint animated grain · "LOADING" rows at the top (moving left) and bottom (moving right), Space Grotesk Medium, 24% tracking, `#DBD9E5` · original REEM logo (`public/brand/reem-logo.webp`) as the progress bar: traced outline when empty, filled bottom-up with the full-colour logo as the page loads. Sizes, speeds, and exit motion are proposed (no Figma frame) |
| **Home showcase** | First Home section after the preloader: full-screen React Bits Drift Wall (`src/components/DriftWall`) of Reem's 18 project images on `#0A0820`: uniform 16:10 tiles (images cropped with `object-fit: cover`, focal points where needed), light overlay (dim 0.92, overlay 12%), curated column layouts for 7/5/3 columns (desktop/tablet/mobile, proposed) so related projects never sit side by side — see `HomeShowcase/projects.ts`. Scroll hand-off: the wall stays pinned, scales to 0.88 and fades while the intro slides over it, fading in from 30% and scaling from 0.94 |
| **Home intro** | Figma `251:2005` → `251:2023`. 3D ID badge (React Bits Lanyard physics, `src/components/Lanyard`) whose face is the glass-holder render + portrait + text painted at Figma positions; pinned, scrubbed scroll lifts and shrinks it (anchor kept at the top edge) while the gradient turns 251.98° → 105.48°, then reveals roles 01–04 (number → title → accent → rule → skills). Desktop uses the 1728 × 1117 artboard scaled to fit (`--u`). Tablet/mobile (proposed): only the badge stage is pinned while the badge shrinks (holder ends at 40% of the screen height); the role groups then flow below it — 2 columns on tablet, 1 on mobile — revealing in order as each scrolls in |
| **Site header** | Fixed at the top (`SiteHeader`): logo, nav pill, LET'S TALK; menu button + panel below 1024px. On Home it slides in once Selected Work reaches 45% of the screen and stays for the rest of the page (hidden over the showcase and intro); always shown on other pages. Content is offset by `--site-header-h` |
| **Home Selected Work** | One screen tall on desktop: heading with glowing gold lines, subtitle, the circular gallery (React Bits Circular Gallery motion, `src/components/CircularGallery`), pagination, VIEW ALL PROJECTS. Items are sized from the remaining height; arc bend 3, gap 0.26 × item width, edges faded; 5 items on desktop, centre + peeking neighbours on tablet/mobile (proposed). Drag/swipe with inertia and snapping, arrow keys, wheel (horizontal only). First click expands the project's landscape preview (Supabase `projects.image`) centred over the dimmed gallery; a second click opens `/projects/:slug`; Escape, outside click or × closes. Scroll-scrubbed entrance: heading → lines → subtitle → images rising from below → pagination → button |
| **Home About Me** | Figma `251:2055` ("Home S3"): `SectionLabel` (gold bar + eyebrow), 64px heading (white, "ACTUALLY USE." in one gold gradient across two lines), 20px introduction, `GoldOutlineButton` MORE ABOUT ME (→ `/about`) on the left; the glass orb (`GlossyOrb`, replaces the Figma liquid-metal image) centred on the page; 20px paragraph and the "Passionate" card (night tint, #E0A84E border 3px top/left, radius 23) on the right. The card's border carries a gold reflection travelling clockwise once every 8s (conic gradient masked to the border, plus a soft outer glow), paused off screen and still with reduced motion. Desktop (≥ 1200 × 640): one scrubbed timeline — the orb descends from above while the section rises, then the section pins (1.6 screens) while label → heading lines → introduction → paragraph → card (from the right edge) → button appear; the orb turns one revolution over the sequence (its reflections turn with it). Tablet / mobile (proposed): one column in reveal order (orb first), each element revealing as it scrolls in; the site header gets a soft night fade behind it there so text never shows through |
| **Home closing CTA** | Figma `251:2175` ("Home S5"): `SectionLabel` HAVE AN IDEA?, 64px heading (TOGETHER. in gold), 20px line (Montserrat, line height 1.64), `GoldButton` LET'S TALK (→ `/contact`) on the left; the glossy shape (`assets/images/footer/glossy-shape.webp`, 884 × 658, bleeding off the right edge) with a gentle float and a soft reflection sweeping across it every 7.5s (masked to the shape, paused off screen); a glowing gold rule, then `SiteFooter`. Wide screens (≥ 1024 × 600): one scrubbed timeline to the end of the page — shape from the right → label → heading lines → text → button → rule → logo, divider, links, contact links, rule, copyright. Stacked (proposed): shape above the copy, each part revealing as it scrolls in |
| **About hero** | Figma `251:66`: 96px heading "I DESIGN / EXPERIENCES / WITH PURPOSE." (gold PURPOSE.), 20px intro, `GoldButton` LET'S TALK + `GoldOutlineButton` EXPLORE MY WORK on the left; portrait 596 × 634 (radius 124, 4px #F89722 → #FADE85 stroke outside on top/right/bottom) and the handwritten "Creative Mind Always Building" note as a gold neon sign (lit copy + halo + bloom screened over the tube; 9s on/off cycle, lit and steady on hover, paused off screen). Background `--gradient-page-about-hero`. Wide (≥ 1200 × 600): the 1728 × 820 stage scaled to fit under the header; the hero pins 0.9 screens while the copy reveals in order. Stacked (proposed): portrait + note, then the copy, each part revealing with the scroll (a timed reveal when the page can't scroll) |
| **About My Story** | Figma `251:81`: `SectionLabel` MY STORY and the ribbon knot (`story-knot.webp`, 802 × 589) on the left; 64px heading (gold "BIGGER VISION." across two lines), two 20px paragraphs and `GoldOutlineButton` DOWNLOAD RESUME (download variant; file from Supabase `site_profile.cv_url`, shown disabled while none is set) on the right. Wide: one scrubbed timeline from the section's top entering to its bottom settling — the label slides in from the left, then heading lines → paragraphs → button; the knot (shared with My Skills, see below) lands in its slot over the same distance. Stacked (proposed): label, knot (drops in from the upper right), copy, each part revealing as it scrolls in |
| **About My Skills** | Figma `251:94`: `SectionLabel` MY SKILLS + 64px "TOOLS & SKILLS / I WORK WITH." (gold) on the left, 20px paragraph (717 wide) on the right; below, eight `SkillCard`s (dark violet glass, neon violet border, gold rim light, gold neon icon / Figma logo, title, list, number badge; sized in container units) orbiting the knot with `OrbitCards` (adapted React Bits Orbit Images): elliptical path (rx 560, ry 230, −6°), depth scale/dim/layering around the centre, glowing gold line drawn behind and in front, DESIGN / DEVELOP / CREATE tags and light dots on the line; hover (or tap) pauses the orbit at once and lifts that card to the front (×1.22, stronger glow), resuming from the same spot. Reveal: label → heading lines → paragraph (scrubbed), then the orbit fades in and the cards spread out. Below 768px (proposed): knot, then the cards in a grid. The Figma centre object is baked into the flat orbit image, so the My Story knot render stands in for now. The knot is one shared element (`SharedKnot`): from above the right side into the My Story slot, then on down to the orbit centre (resizing), as scroll-linked screen-space curves; on arrival it hands over to the orbit's own knot at the identical spot so cards pass in front of and behind it |
| **About Journey** | Figma `251:102`: `SectionLabel` EDUCATION & EXPERIENCE, 64px "MY JOURNEY / SO FAR." (gold), 20px paragraph (541 wide) on the left; a 3px gold timeline (#F89722 → #FADE85 → #E0A84E) with three glowing #FADE85 dots (5.4%, 37.9%, 70.8%; soft pulse) above three cards 317 × 354, 27 apart (gold tint 8%, 0.8px #FADE85, radius 14; 71px gold icon, underlined gold period, 20px title, 16px text; sized in container units). Cards wrapped in `HoloCard` (adapted React Bits Holo Card: spring tilt towards the pointer, ×1.04 lift, idle drift; gold glare, foil shimmer and border highlight). Reveal (scrubbed): label → heading lines → paragraph → line draws left to right, dots light as reached → cards left to right. 1024–1299px (proposed): intro above. Below 1024px (proposed): vertical timeline, line tip following the scroll, dot + card appearing as it reaches them |
| **About Values** | Figma `251:48` (y 4012–4890): `SectionLabel` MY VALUES, 64px "WHAT DRIVES ME FORWARD." (gold FORWARD.), four cards 514 × 197 in a 2 × 2 grid (gaps 47 / 39; gold tint 8%, 0.8px #FADE85, radius 14; 100px icon tile, 32px Space Grotesk Bold title, 18px text) wrapped in `HoloCard`; the VR character (547 × 705) on the right; two gold light curves (`GoldCurve`, Figma Vector 9/10 with their double glow), top right and — turned 180° — bottom left. Reveal (scrubbed): both curves draw together (mask along the centre line) → character rises in → its visor's gold line lights up (traced overlay: breathing glow + a glint travelling every 4.2s, paused off screen) → label → title → cards in reading order. Below 1200px (proposed): character first, then text and cards (2 columns, 1 under 640px) |
| **Mobile menu** | Below 1024px the header's menu button opens `StaggeredMenu` (adapted React Bits): violet and gold pre-layers sweep in, then the night panel; items (Space Grotesk Bold, uppercase) rise in with a stagger, gold numbering, the active page in gold with a glow, socials from Supabase; scroll (and Lenis) locked while open; closes on navigation, Escape, or resizing to desktop |
| **Footer** | Gold gradient divider · R logo 90×91 · vertical divider · links 16px gap 49 · social links (42px icons, 18px labels, gap 55) · divider · copyright 16px. Implemented as `SiteFooter` (R mark, gold divider, Home/Work/About/Contact, Email/LinkedIn/Behance/GitHub from Supabase `social_links` and `site_profile.email`; Email falls back to `/contact` while no email is set) |

Icons come from Iconify sets (akar-icons, clarity, ant-design, famicons, andrsrxn, energy-icons, iconamoon). Export them from Figma as SVGs when each component is built.

## Decorative assets

Glossy purple/gold 3D renders: the ID-badge hero, a liquid blob (Home about), a liquid wave (footer CTA), a ribbon knot (About story), a VR-headset bust (About values), a robotic hand (Skills hero), a tool orbit (Skills toolkit), a telephone (Contact), and a device mockup (Contact). Export each one from Figma at full resolution when its section is built. Don't redraw them.

## Candidates for motion (no behaviour decided yet)

Preloader → hero hand-off, the ID badge and its orbit rings, the role titles around the badge, 3D renders (float or parallax), the fanned project carousel, card and button hover states, the timeline line and dots, the tool orbit, the contact telephone cord, section reveals on scroll, and page transitions.

## Conventions

- Use tokens and text-style classes. Never hard-code a colour, size, radius, or shadow that has a token.
- One folder per component: `ComponentName/ComponentName.tsx` + `ComponentName.module.css`.
- Reuse global classes from a CSS Module with `composes: type-heading from global;`.
- Gradient words: wrap them in a `<span>` with a `.text-gradient-*` class inside the heading.
- Values that aren't in Figma (tablet and mobile layouts, hover states, motion) must be marked as proposed and confirmed with Reem.
