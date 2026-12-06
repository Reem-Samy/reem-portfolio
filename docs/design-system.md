# Reem Portfolio — Design System

Reference for building every page consistently.

- **Identity (2026 rebrand):** a dark editorial palette taken from the computed colours of decocode.cz, with Reem's orange and white REEM logo.
- **Layout source:** the Figma file **Reem Samy Portfolio**, page "screens", still sets the layout, spacing and type scale: **Home** (`331:5`), **About** (`251:48`), **Skills & Tools** (`251:546`) and **Contact** (`251:1777`).
- **Interaction references:**
  - torquestudio.es: navigation and cursor
  - weflash.studio: CTA, footer and marker links
  - aerukart.com/about: the About page structure and its scroll motion

The code holds the values:

- tokens: [`src/styles/tokens.css`](../src/styles/tokens.css)
- text styles: [`src/styles/typography.css`](../src/styles/typography.css)
- shared helpers (`.container`, `.text-accent`, `.marker`, `.eyebrow`): [`src/styles/utilities.css`](../src/styles/utilities.css)

## Visual direction

The look is near-black ink surfaces, white type and a single brand orange accent.

- **Headings:** large, uppercase and tightly tracked Space Grotesk, with the key word(s) in flat orange. There are no gradients on type.
- **Labels:** small mono uppercase (Space Mono) with an orange square.
- **Buttons:** square-cut.
- **Glass:** only on the header pill.
- **Light:** faint orange radial glows, never neon.

## Colour (decocode.cz computed values)

| Role | Value | Token |
| --- | --- | --- |
| Page background | `#0E1015` | `--color-bg` (`--color-ink-950`) |
| Surface / raised | `#1D2027` / `#272B33` | `--color-surface`, `--color-surface-raised` |
| Hairline / frame / rule | `#343740` / `#42464F` / `#4B4E57` | `--color-hairline`, `--color-border-soft`, `--color-rule` |
| Border / grey | `#6F737C` / `#4F5661` | `--color-border`, `--color-ink-600` |
| Muted text | `#AEB3C2` | `--color-text-muted`, `--color-text-body` |
| Text | `#FDFDFD` | `--color-text`, `--color-text-heading` |
| Accent (brand orange) | `#FF641C` | `--color-accent` |
| Deep accent | `#A93900` | `--color-accent-strong` |
| Signal / focus ring | `#D7FF3F` | `--color-signal`, `--color-focus-ring` |
| Text on accent | `#0E1015` | `--color-on-accent` |
| Scrim / soft scrim / veil | `rgb(14 16 21 / 72%)`, `/ 28%`, `rgb(14 15 21 / 97%)` | `--color-scrim`, `--color-scrim-soft`, `--color-veil` |
| Logo colours (never recoloured) | `#FFFFFF`, `#FC6905` | `--color-logo-white`, `--color-logo-orange` |

Project images are never recoloured.

## Typography

| Style | Font | Notes | Class / token |
| --- | --- | --- | --- |
| Display / headings | Space Grotesk Bold | Uppercase, line-height ≈ 0.92–1.18, tracking −0.02em (−0.04em for oversized) | `.type-display`, `.type-heading`, `--tracking-display`, `--tracking-tight` |
| Eyebrow / labels | Space Mono 400 | 12px, uppercase, 0.11em tracking (0.16em for group labels) | `.type-eyebrow`, `.eyebrow`, `SectionLabel` |
| Buttons | Space Grotesk Bold | 13px, uppercase, 0.08em tracking | `Button` |
| Body | Montserrat Medium | 16–20px, line-height 1.6–1.8, muted colour | `.type-body` |

The fonts are loaded from Google Fonts in `index.html`: Space Grotesk 500/700, Montserrat 500/900 and Space Mono 400.

## Motion

| Use | Value |
| --- | --- |
| Main easing | `cubic-bezier(.16, .84, .3, 1)` (`--ease-out-expo`, torquestudio.es) |
| Spring | `cubic-bezier(.34, 1.56, .64, 1)` (`--ease-spring`) |
| Scroll | One Lenis instance, driven by the GSAP ticker. ScrollTrigger animations are scrubbed and reversible. |
| Reduced motion | No pinning or scrubbing: the final states are shown, and WebGL backgrounds stay still. The custom cursor falls back to the system cursor. |

## Components

| Component | Spec |
| --- | --- |
| **Logo** | `BrandLogo` is an inline vector of the supplied REEM logo, traced from the artwork, in its original white and orange. One component is used for the header, the preloader progress, the footer wordmark and the favicon (`public/favicon.svg`). |
| **Preloader** | Base colour with a faint animated grain. Mono "LOADING" rows with orange squares: the top row moves right → left, the bottom row left → right. The logo outline fills bottom-up in the logo's own colours as the page really loads (fonts, critical images, window `load`). Then the rows slide away, the logo eases forward and the overlay dissolves. It plays once per visit, never on in-app navigation. |
| **Site header** | `SiteHeader` (torquestudio.es): a fixed 72px bar 14px from the top.<br>• At the top of the page it is transparent. Once scrolled it becomes a glass pill: `rgb(14 16 21 / 50%)`, `blur(28px) saturate(1.4)`, inset light rim and a soft shadow.<br>• Desktop: logo · centred links (14.4px, muted → white; current page with a 1px underline) with a glass "drop" sliding under the hovered or focused link · LET'S TALK glass pill that turns white, with an orange arrow badge.<br>• The entrance staggers in after the preloader.<br>• ≤ 880px: the burger morphs to a cross and a full-screen veil panel drops from the top. It has numbered 2.6rem links, the CTA, and contact and social links from Supabase. Focus is trapped, Escape closes it and scrolling is locked.<br>• Panel link hover (moisez.com): a hand-drawn orange double stroke draws in from the left (0.55s) while the word slides 1.7em right; the other links dim to muted. On leaving, the stroke wipes out to the right. Mouse hover and keyboard focus only; reduced motion: no stroke, no slide. |
| **Custom cursor** | `CustomCursor`: Reem's eight-pointed star (36px; long points on the axes, shorter diagonals), solid brand orange with no glow, following the pointer with a light 0.5 interpolation.<br>• Over links, buttons and the About Me discs it scales up to 1.3×; a click dips it briefly (0.8×, or 1.1× while hovering) before it eases back.<br>• Over `[data-cursor="explore"]` (project cards and previews) it becomes an EXPLORE label on a tilted orange marker block (weflash.studio).<br>• Text fields keep the I-beam.<br>• It is disabled for touch, ≤ 880px, reduced motion and forced colours. |
| **Scroll indicator** | `ScrollIndicator` (moisez.com) replaces the native scrollbar: a 1px track in the lower-right corner (about the bottom quarter of the screen) with a 3 × 36px white thumb. With a mouse the thumb can be dragged and the track clicked; on touch screens it only shows the position. |
| **Button** | `Button`: square-cut, uppercase 13px label, `em`-based.<br>• `primary`: orange fill, dark text.<br>• `outline`: light hairline that fills white.<br>• The arrow icon swaps out to the top right and in from the bottom left. The `download` icon drops instead.<br>• It renders as a route link, a file/external link or a plain button. |
| **Section label** | `SectionLabel`: a 0.6em orange square followed by the mono eyebrow in the muted colour. |
| **Marker link** | `.marker` + `.marker__label` (weflash.studio). A slightly tilted, rough-cornered orange block sweeps in from the left while the label flips to dark ink in the same sweep. It responds to hover, `:focus-visible` and the current page. |
| **Home showcase** | React Bits Drift Wall of Reem's project images. A scroll-scrubbed circular iris opens through it, with an orange/grey edge light, rim tiles pushed outward and lifted, and full reversibility. It reveals the intro behind it. |
| **Home intro** | The official React Bits **Profile Card**, with:<br>• Reem's portrait<br>• "Reem Mohamed Samy", "UI/UX Designer & Frontend Developer"<br>• handle `@Reem-Samy` and status "Design Student"<br>• Contact → `/contact`<br><br>Its foil, glare, tilt and intro are untouched. It opens large in the iris. Pinned and scrubbed, it settles into the centre of the 1728 × 1117 composition (480 design px tall, centred at y 560) while roles 01–04 appear around it (orange number, accent word and rule).<br><br>Tablet/mobile (proposed): only the card stage pins while the card shrinks towards the top. The roles flow below it (2 columns / 1). |
| **Selected Work** | Circular Gallery (Supabase featured projects) with the two-step open: portrait → landscape preview → project page. Thin orange heading lines, orange active pagination bar, VIEW ALL PROJECTS outline button. The gallery and preview show the EXPLORE cursor. |
| **Home About Me** | Editorial, type-led section (moisez.com) on a fine six-column grid.<br>• Top: ABOUT ME label and the introduction. Then the oversized heading I DESIGNED THINGS / PEOPLE ACTUALLY / USE. (longest line ≈ 84% of the content width; below 1024px the lines break between words), a floor line, then the second paragraph, the "Passionate" line and MORE ABOUT ME (`/about`).<br>• Asterisk discs (orange / black / white, each with an inner ring) fall in and settle on and around the letters with Matter.js physics: every heading word is an invisible collision body, the section edges are walls. 18 discs on desktop, 12 on tablet, 8 on mobile.<br>• The mouse nudges nearby discs; any disc can be grabbed and thrown (touch too: a drag that starts on a disc moves it, other swipes scroll).<br>• Entrance (once): label → introduction → heading lines → floor line and discs → closing row. The simulation runs while the section is on screen and pauses off screen. Reduced motion: no entrance; the discs are shown at rest. |
| **Closing CTA** | `ContactCta` (weflash.studio), shared by Home and About.<br>• Centred: HAVE AN IDEA? · LET'S CREATE / SOMETHING / TOGETHER. (lines rise out of masks; TOGETHER. in orange) · one line of text · LET'S TALK (`/contact`).<br>• Background: the official React Bits **Holo Mosaic** (`#14171D` tiles, `#C9CED9` metal, warm spectrum, low saturation) under a dark centre scrim and an orange bottom glow.<br>• The mosaic pauses off screen and with reduced motion, and content clicks are never blocked. |
| **Footer** | `SiteFooter` (weflash.studio), global in the layout. The footer is a full-screen `#0A0C10` band with a soft orange glow.<br>• Its content starts −25% higher and settles as the page ends, so it is uncovered beneath the section above (scrubbed, reversible).<br>• Link groups: Navigation · Services (Reem's four disciplines → `/services`) · Portfolio (All projects + featured projects from Supabase) · Contact (Supabase email when set, LET'S TALK) · Social (LinkedIn / Behance / GitHub, links only once URLs are set in Supabase).<br>• Below the groups: the full-width REEM wordmark, then the copyright and Back to top. |
| **About page** | Structure and motion follow aerukart.com/about. Nothing is pinned; reveals are scrubbed via `useScrollReveal` (`data-reveal="line"`, `"fade"`, `"rule"`).<br>• **Intro:** "Hi, I'm Reem" label, I DESIGN / EXPERIENCES / WITH PURPOSE., the introduction, DOWNLOAD RESUME and EXPLORE MY WORK.<br>• **Portrait:** a wide frame uncovered by a 6 × 4 block mask, with a name / role caption.<br>• **My Story.**<br>• **Education & Experience:** a sticky column with the current step's large marker (2022 / 2023 / Now) and a rail whose orange fill follows the scroll; dots light as they pass the middle.<br>• **My Skills:** a 4-column ruled index.<br>• **My Values:** ruled rows.<br>• The closing CTA. |
| **Work page** | `/projects`; structure and motion follow weflash.studio/projekte. Every published project comes from Supabase (`fetchPublishedProjects`); the selected category is kept in the URL (`?category=…`).<br>• **Hero:** MY PORTFOLIO · SELECTED / WORK. · one line of text, centred in a 3D helix of project screens (24 screens, 40° apart, a 6.89vh rise each; radius min(52vw, 110vh); landscape images and portrait covers repeated). It turns 10° a second and further with the scroll, winds in on entrance as the camera pulls back out of the helix, flies the camera back in (the screens spread and pass by) as the hero scrolls away, and holds (a pin without added spacing) while the grid slides over it. The heading sits on the helix axis, so front screens pass in front of it; the label and text stay on a flat layer above.<br>• **Grid:** the projects with images, in two columns (32px gap at 1440, 96px between cards, the right column starting two gaps lower; one column below 768px). Each card: the image as a screen in a dark panel lit by a faint orange glow (the window takes the image's proportions within 84% of the panel, so nothing is cropped) · 28px name · description · 11px mono tags in 1px frames. Hover: image to 104%, warmer panel light, tags fill white one after another (70ms apart), EXPLORE cursor label anywhere over the card. Touch: an orange arrow button on the image. Reveal (once): the panel unmasks upwards, the image settles from 118%, then name, text and tags. The right column drifts ±70px against the left. The section holds for one screen while the next one rises over it.<br>• **Filter:** ALL PROJECTS and every category with published work (with counts), 12px mono labels in thin frames; selected = orange. Arrow keys move between them.<br>• **More projects:** published projects without images, as ruled text rows on a light (paper) panel: name · description · tags + arrow; hover fades the other rows and slides the name; a preview screen with the project's cover (only when it has one) follows the pointer up and down the list. The panel rises with a torn top edge, tilted 2.2° and straightening as it comes in; at its end it holds and slides 35% left.<br>• Then the shared closing CTA, sweeping in from the right over the held panel (tilted 6°, straightening; one screen of scroll), and the footer. Reduced motion: the helix stands still; no pins, sweeps or reveals. |
| **Services page** | `/services`; structure and motion follow duo-studio.co/services, content from Reem's Services design. Services come from Supabase (`fetchServicesContent`: `services`); reveals via `useScrollReveal` keyed on the loaded content.<br>• **Hero** (laboiteaslides.fr "La méthode LABAS"): a full screen (`#12151b` with a soft orange glow from below) with the SERVICES label under the header and the oversized, centred WHAT I CAN / CREATE / FOR YOU. (uppercase, FOR YOU. in orange), whose last line runs into a row of glass blades across the lower third (from 68% down). The blades are Three.js boxes (24px apart, smoky transmissive glass, `ServicesHero/glassScene.ts`, loaded with this page only); below their top edge the heading is only seen through them, refracted. Entrance: the blades rise from below, centre first, turning square as they land; the lines rise out of masks; the label wipes in. Scroll (scrubbed, reversible): the screen holds (65svh) while the lines sink back (last first) and the blades turn outwards and sink; then a panel with a curved top edge (flattening as it rises) comes up over it, carrying the description, whose words light up with the scroll. Phones (proposed): heading min(15vw, 17svh). Reduced motion: everything in place; without WebGL the heading shows whole.<br>• **What I offer:** MY SERVICES · WHAT / I OFFER. + intro. Full-width rows: bracketed numeral [I]–[IV] · description · oversized uppercase title set right. Hover: an orange band grows from the left across the row and its type turns ink.<br>• **What's included?:** MY DELIVERABLES, then the deliverables from all services (each once) as ruled, numbered rows.<br>• **My workflow** (miscstudio.nl "How it works"): MY WORKFLOW · From first call to launch. · 01 / 05 counter. The section is 520svh; its stage holds (sticky) while five stages (content in `ServicesWorkflow/workflowSteps.ts`) rise through the middle, 62svh apart, sharp at the centre and blurring (up to 12px) and fading away from it. A ring mostly off the left edge carries the numbers 01–05, 28° apart; it turns one notch per step and the current number is white with an orange dot. On the right (56% wide) a 2D canvas draws the stage's line icon (speech bubble, document with check, wireframe layout, code brackets, rocket) as 2px orange dots on a 4px grid; between stages the dots burst outwards and re-form into the next icon, driven by the scroll alone (reversible). The pointer shoves dots within 175px, which spring back. When the scroll rests within 0.3 of a stage it glides onto it. Drawing pauses off screen. Below 1024px (proposed): the dial is an arc across the top (17° apart), the dots under it and the text at 79% height; the top row is visually hidden. Reduced motion: a plain list, each stage with its icon.<br>• **Selected work** (miscstudio.nl "Selected work"): SELECTED WORK label · 01 / 05 counter (the featured projects with a landscape image, from Supabase) over the centred Made with care. / Built to last. (second line orange; bold, 0.9 line height, −0.05em tracking; its lines rise out of masks once as the section comes up, 90ms apart). The section is the ring's turn (46svh per radian) plus a screen tall; its stage holds (sticky) while the projects come round a leaning ring of curved screens standing on the heading (Three.js, `ServicesWork/orbitScene.ts`, 1.2 rad apart; the screen takes the image's proportions within 1.45–1.9): in low on the right, across the front over the type, out high on the left, tipping over while the ring turns and straightening when it stops, breaking into 2px orange dots on a 4px grid round the sides (and while loading). The ring starts and ends with every screen out of sight. Caption: title · category and types (mono, orange) · description, with ← → buttons and VIEW PROJECT; it hides while no screen is at the front. Drag or flick turns the ring and it settles on a screen; buttons and arrow keys step it (both move the page's scroll). The screen under the pointer comes forward and the cursor shows EXPLORE; a click opens the project. Narrower screens (proposed): the lens widens so the front screen fills about 80% of the width; on phones the caption stacks. Reduced motion or no WebGL: the heading and a grid of the projects.<br>• Then the shared closing CTA and the footer. Tablet/mobile (proposed): rows stack the description under the title; work images in one column. |

## Breakpoints (proposed; the design has desktop frames only)

- Mobile: < 768px
- Tablet: 768–1199px
- Desktop: ≥ 1200px
- Header and cursor: switch at 880px

## Conventions

- Use tokens and text-style classes. Never hard-code a colour, size, radius or shadow that has a token.
- One folder per component: `ComponentName/ComponentName.tsx` + `ComponentName.module.css`.
- Accent words: wrap them in a `<span className="text-accent">` inside the heading.
- Values that aren't in Figma (tablet and mobile layouts, hover states, motion) are proposed and must be confirmed with Reem.
