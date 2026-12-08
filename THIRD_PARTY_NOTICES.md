# Third-party notices

This project includes code adapted from the following third-party work.

## React Bits — Drift Wall, Circular Gallery, Profile Card and Holo Mosaic

- Source: https://reactbits.dev/components/drift-wall, https://reactbits.dev/components/circular-gallery, https://reactbits.dev/components/profile-card and https://reactbits.dev/backgrounds/holo-mosaic (https://github.com/DavidHDev/react-bits)
- Used in:
  - `src/components/DriftWall/` (perspective wall, column drift, hover lift, and parallax, adapted for the Home project showcase and its circular iris reveal)
  - `src/components/CircularGallery/` and `src/pages/Home/HomeWork/workLayout.ts` (arc geometry, eased follow, drag inertia, snapping and edge fade, re-implemented with DOM elements for the Home Selected Work gallery)
  - `src/components/ProfileCard/` and `src/assets/images/profile-card/iconpattern.png` (the official Profile Card and its demo icon pattern, used for the Home intro card; minimal adaptations listed in the file header)
  - `src/components/HoloMosaic/` (the official Holo Mosaic WebGL background, used behind the closing call to action; minimal adaptations listed in the file header)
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

## World Atlas and TopoJSON Client — success page globe

- Source: https://github.com/topojson/world-atlas (coastline data, `land-110m.json`, built from Natural Earth, https://www.naturalearthdata.com, which is in the public domain) and https://github.com/topojson/topojson-client
- Used in: `src/pages/ContactSent/SentGlobe/globeScene.ts` (continent outlines of the outline globe on the message sent page)
- License (both packages, ISC):

> Copyright 2012-2019 (topojson-client) and 2013-2019 (world-atlas) Michael Bostock
>
> Permission to use, copy, modify, and/or distribute this software for any purpose
> with or without fee is hereby granted, provided that the above copyright notice
> and this permission notice appear in all copies.
>
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
> REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
> FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
> INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
> OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
> TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
> THIS SOFTWARE.
