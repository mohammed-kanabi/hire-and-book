-- One-time setup: run in Supabase Dashboard -> SQL Editor
-- (https://supabase.com/dashboard/project/lqdczmwocrjprgfkriob/sql)
-- Email is already confirmed; this grants the admin role and removes mock content.

-- 1. Grant the admin role.
--    The role-escalation guard trigger blocks role changes when no admin exists yet,
--    so disable it just for this statement and re-enable right after.
alter table public.profiles disable trigger profiles_prevent_role_self_escalation;

insert into public.profiles (id, display_name, role)
values ('09ded215-3bbb-4b54-baa8-63659faf4128', 'Admin', 'admin')
on conflict (id) do update set role = 'admin';

alter table public.profiles enable trigger profiles_prevent_role_self_escalation;

-- 2. Remove mock content (you will add real data from the admin panel)
delete from public.real_moments;
delete from public.hero_gallery_images;
delete from public.home_category_tiles;

-- Verify: should show hamabest2020@gmail.com with role 'admin'
select u.email, p.role
from auth.users u
join public.profiles p on p.id = u.id;
