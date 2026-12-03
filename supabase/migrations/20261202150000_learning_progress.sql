-- Learning path progress: one row per completed node on /learn.
-- node_id mirrors src/constants/learningPath.js (`category.algorithmKey` or `lesson.key`).
-- Insert-only for clients: progress cannot be edited or un-done.

create table public.learning_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  node_id text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, node_id),
  constraint learning_progress_node_id_format check (
    node_id ~ '^[a-z][A-Za-z]*\.[A-Za-z]+$' and char_length(node_id) <= 64
  )
);

comment on table public.learning_progress is
  'Completed learning-path nodes per user; node ids come from src/constants/learningPath.js.';

alter table public.learning_progress enable row level security;

create policy "learning_progress_select_own"
  on public.learning_progress
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "learning_progress_insert_own"
  on public.learning_progress
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Supabase default privileges grant everything on new public tables; narrow them.
revoke all on public.learning_progress from anon, authenticated;
grant select, insert on public.learning_progress to authenticated;

-- Row cap so a client cannot fill the table with made-up node ids.
-- A re-insert of an existing node skips the count, so ON CONFLICT DO NOTHING
-- keeps working for a user who is at the cap.
create or replace function public.check_learning_progress_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.learning_progress
    where user_id = new.user_id and node_id = new.node_id
  ) then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtext('learning_progress'), hashtext(new.user_id::text));
  if (select count(*) from public.learning_progress where user_id = new.user_id) >= 100 then
    raise exception 'learning_progress_limit'
      using hint = 'A user can store at most 100 completed learning-path nodes.';
  end if;
  return new;
end;
$$;

create trigger enforce_learning_progress_limit
  before insert on public.learning_progress
  for each row
  execute function public.check_learning_progress_limit();
