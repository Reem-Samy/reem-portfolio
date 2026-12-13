begin;

insert into public.projects (title, slug, short_description, project_type, category_id, status, is_featured, sort_order, live_url)
select v.title, v.slug, v.short_description, v.project_type, c.category_id, 'Published', false, v.sort_order, v.live_url
from (
  values
    ('CyberShield', 'cybershield', 'CyberShield, a security operations dashboard for tracking incidents, threats and vulnerabilities.', 'Dashboard · UI/UX', 'data-visualization-dashboard', 6, null),
    ('ROBO-RA', 'robo-ra', 'ROBO-RA, a mobile memory game about a pharaoh-styled robot rebuilding its lost memory.', 'Mobile Game · UI/UX', 'game-design-development', 7, null),
    ('Smart Watch Interface', 'smart-watch', 'A smartwatch interface for apps, health, workouts, messages and quick settings.', 'Wearable UI', 'ui-ux-design', 8, null),
    ('Low-Poly Car', 'low-poly-car', 'A low-poly sports car, modelled in Blender and published on the web as an interactive model.', '3D Modeling · Web', '3d-modeling-art', 9, 'https://reem-samy.com/3d%20car/')
) as v(title, slug, short_description, project_type, category_slug, sort_order, live_url)
join public.categories c on c.slug = v.category_slug
where not exists (select 1 from public.projects p where p.slug = v.slug);

commit;
