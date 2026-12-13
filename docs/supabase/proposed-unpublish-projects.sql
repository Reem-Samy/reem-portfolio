begin;

update public.projects
set status = 'Draft'
where slug in ('reem-identity', 'maison-elise', 'neon-rings-series')
  and status = 'Published';

commit;
