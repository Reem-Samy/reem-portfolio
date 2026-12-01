# Third-party notices

This project includes code adapted from the following third-party work.

## React Bits — Lanyard, Drift Wall, Circular Gallery, Staggered Menu, Orbit Images and Holo Card

- Source: https://reactbits.dev/components/lanyard, https://reactbits.dev/components/drift-wall, https://reactbits.dev/components/circular-gallery, https://reactbits.dev/components/staggered-menu, https://reactbits.dev/animations/orbit-images and https://reactbits.dev/components/holo-card (https://github.com/DavidHDev/react-bits)
- Used in:
  - `src/components/Lanyard/` (physics, strap rendering, dragging, and render loop, adapted for the Home intro ID badge)
  - `src/components/DriftWall/` (perspective wall, column drift, hover lift, and parallax, adapted for the Home project showcase)
  - `src/components/CircularGallery/` and `src/pages/Home/HomeWork/workLayout.ts` (arc geometry, eased follow, drag inertia, snapping and edge fade, re-implemented with DOM elements for the Home Selected Work gallery)
  - `src/components/StaggeredMenu/` (pre-layer and panel sweep, staggered item reveal, numbering and socials timelines, adapted for the mobile navigation)
  - `src/components/OrbitCards/` (orbit sampling, depth layering, two-layer orbit line and intro, adapted from Orbit Images by Dominik Koch for the About skill cards)
  - `src/components/HoloCard/` (spring-driven tilt, light, lift, idle drift and shadow engine; the WebGL foil replaced with gold CSS light layers for the About journey cards)
- License (applies to all of them; reproduced in full):

> MIT + Commons Clause License Condition v1.0
>
> Copyright (c) 2026 David Haz
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, and distribute the Software **as part of an application, website, or product**, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> ## Commons Clause Restriction
>
> You may use this Software, including for any commercial purpose, **so long as you do not sell, sublicense, or redistribute the components themselves-whether alone, in a bundle, or as a ported version.**
>
> The same restriction covers the React Bits tools (Background Studio, Texture Lab, Shape Magic, Center Stage, Sound Lab and any tools added later) and the sounds in the sound library. **You may not sell, sublicense, or redistribute the tools or the sounds themselves, or offer the tools or a substantially similar copy of them as a hosted service-whether alone, in a bundle, or as a ported version.**
>
> What you make with the tools is yours to use. You can use exported code, images, videos, and audio files in any personal or commercial application, website, or product, including paid ones. **You may not sell or redistribute the exports on their own, either individually or as the product itself, such as a sound, texture, background, or template pack.**
>
> ## No Warranty
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.
