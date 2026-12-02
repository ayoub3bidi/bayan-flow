-- Free or Pro plan per idea: the suggester proposes it, admins decide.
-- Published Pro ideas show a "Pro plan" chip on the board.

alter table public.ideas add column is_pro boolean not null default false;

comment on column public.ideas.is_pro is
  'Free (false) or Pro plan (true). Suggester proposes it on insert; admins can change it. Published Pro ideas show a Pro chip.';

-- The seeded /pro features.
update public.ideas set is_pro = true where pro_key is not null;

grant insert (is_pro) on public.ideas to authenticated;
-- Rows stay admin-only through the ideas_update_admin policy.
grant update (is_pro) on public.ideas to authenticated;
