# Proposed Supabase changes

These files are prepared for review and have **not** been applied to the production database.

## proposed-showcase-projects.sql

Adds the four projects that currently live only in the local showcase catalog (`src/data/showcase/index.ts`):

| Slug | Title | Category |
| --- | --- | --- |
| `cybershield` | CyberShield | Data Visualization / Dashboard |
| `robo-ra` | ROBO-RA | Game Design / Development |
| `smart-watch` | Smart Watch Interface | UI/UX Design |
| `low-poly-car` | Low-Poly Car | 3D Modeling / 3D Art |

- Insert only. No existing rows, tables or policies are changed or deleted.
- Idempotent: a project is skipped if its slug already exists.
- Rows are `Published`, not featured, with `sort_order` 6–9 after the five featured projects.
- Images, written copy and 3D models stay in the repository; the site merges them with the database rows by slug, so nothing else needs uploading.

After it is applied, the site reads these projects from Supabase and the local entries in `LOCAL_PROJECTS` are ignored automatically (they are only used when a slug is missing from the database). They can then be removed from the local catalog.

## proposed-unpublish-projects.sql

Takes REEM Identity, Maison Élise and Neon Rings Series out of the public portfolio by changing their `status` from `Published` to `Draft`.

- Nothing is deleted: the rows, their images and their relations stay in the database and can be republished by setting `status` back to `Published`.
- Until it is applied, the site hides the same three slugs through `HIDDEN_PROJECT_SLUGS` in `src/data/showcase/index.ts`, so they are already excluded from every listing, category count, related project and next or previous link, and their detail pages return the 404 page.
- `status` is a plain text column with no check constraint, and the site only reads rows whose status is `Published`.

## Run it

Apply each file from the Supabase SQL editor, or as a migration, once approved.
