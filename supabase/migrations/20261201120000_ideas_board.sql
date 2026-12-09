-- Ideas board: signed-in users upvote ideas and suggest new ones; suggestions stay
-- private until an admin publishes them. RLS + the insert trigger are the authority:
-- monthly credits, lengths and auto-moderation are enforced here, never in the client.
-- Admins are flagged by hand in the dashboard (profiles.is_admin); no email lives here.

-- ---------------------------------------------------------------------------
-- admin flag
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists is_admin boolean not null default false;

comment on column public.profiles.is_admin is
  'Ideas board moderator. Set by hand in the dashboard; not client-writable.';

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

comment on function public.is_admin() is
  'True when the signed-in user is an ideas board admin; the only admin gate in RLS.';

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- tables
-- ---------------------------------------------------------------------------

create table public.ideas (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles (id) on delete set null,
  title text not null,
  body text not null default '',
  status text not null default 'pending',
  moderation_rule text,
  reason text,
  merged_into uuid references public.ideas (id),
  pro_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ideas_title_length check (char_length(title) between 3 and 80),
  constraint ideas_body_length check (char_length(body) <= 500),
  constraint ideas_status_valid check (status in (
    'pending', 'considering', 'planned', 'in_progress', 'shipped',
    'rejected', 'auto_rejected', 'merged'
  )),
  constraint ideas_moderation_rule_valid check (moderation_rule in ('language', 'link')),
  constraint ideas_reason_length check (char_length(reason) <= 120),
  constraint ideas_merged_has_target check ((status = 'merged') = (merged_into is not null))
);

comment on table public.ideas is
  'Ideas board. Published = considering/planned/in_progress/shipped; other statuses are visible to their author and admins only.';
comment on column public.ideas.pro_key is
  'Seeded /pro feature key; the client renders pro.features.<key> translations instead of title/body.';

create index ideas_author_created_idx on public.ideas (author_id, created_at);
create index ideas_status_idx on public.ideas (status);
create index ideas_merged_into_idx on public.ideas (merged_into);

create table public.idea_votes (
  idea_id uuid not null references public.ideas (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (idea_id, user_id)
);

comment on table public.idea_votes is
  'One upvote per user per idea. Readable by the voter only; public counts come from idea_vote_totals().';

create index idea_votes_user_id_idx on public.idea_votes (user_id);

-- Seed before the insert trigger exists, so the board is never empty.
insert into public.ideas (pro_key, title, body, status) values
  ('customInput', 'Custom algorithm inputs', 'Bring your own arrays, graphs, trees, grids, texts, and DP problems into guided visualizations.', 'considering'),
  ('comparison', 'Side-by-side comparison mode', 'Run two algorithms against the same scenario and inspect each decision.', 'considering'),
  ('blocks', 'Blocks for the classroom', 'Save and share block programs, and build custom challenges for your students on top of the free Blocks playground.', 'considering'),
  ('export', 'Unlimited video export', 'Create polished walkthroughs with no watermark (or customize it to your own branding).', 'considering'),
  ('presentation', 'Presentation mode', 'Use a focused teaching view with cleaner chrome and larger visual states.', 'considering'),
  ('quizExam', 'Custom quiz & exam generator', 'Turn any algorithm set into a gradeable quiz or timed exam, exportable as PDF.', 'considering'),
  ('studyGuide', 'Supercharged study notes', 'Export your notes as a study guide, attach runnable code snippets, and search across every algorithm you''ve studied.', 'considering'),
  ('embedWidget', 'Embeddable widget', 'Drop a live, interactive visualizer into your own course site, slides, or blog.', 'considering');

-- ---------------------------------------------------------------------------
-- auto-moderation (port of src/utils/ideaModeration.js; keep the lists in sync,
-- ideaModeration.sqlParity.test.js fails CI on drift)
-- ---------------------------------------------------------------------------

create or replace function public.idea_moderation_rule(p_title text, p_body text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  -- blocked_words:start
  blocked_words constant text[] := array[
    'ass', 'asshole', 'bastard', 'bitch', 'bullshit', 'cock', 'cunt', 'dick',
    'douche', 'piss', 'retard', 'slut', 'twat', 'whore', 'wtf', 'stfu',
    'batard', 'conne', 'connard', 'connasse', 'debile', 'encule', 'merde',
    'nique', 'ntm', 'pute', 'putain', 'salope'
  ];
  -- blocked_words:end
  -- blocked_stems:start
  blocked_stems constant text[] := array[
    'fuck', 'shit', 'bitch', 'cunt', 'motherf', 'encul', 'connar', 'salop',
    'putain'
  ];
  -- blocked_stems:end
  raw text := coalesce(p_title, '') || E'\n' || coalesce(p_body, '');
  normalized text;
  part text;
  run text := '';
  tokens text[] := '{}'::text[];
  token text;
  form text;
begin
  -- lowercase, strip accents (and Arabic harakat, like JS \p{M}), map leet-speak
  normalized := translate(
    regexp_replace(
      normalize(lower(raw), NFD),
      '[\u0300-\u036f\u064b-\u065f\u0670]', '', 'g'
    ),
    '013457@$!', 'oieastasi'
  );

  -- split on non-letters, re-joining spaced-out letters ("f u c k" -> "fuck")
  foreach part in array regexp_split_to_array(normalized, '[^[:alpha:]]+') loop
    continue when part = '';
    if char_length(part) = 1 then
      run := run || part;
      continue;
    end if;
    if run <> '' then
      tokens := array_append(tokens, run);
    end if;
    run := '';
    tokens := array_append(tokens, part);
  end loop;
  if run <> '' then
    tokens := array_append(tokens, run);
  end if;

  foreach token in array tokens loop
    -- "fuuuck" -> "fuck", "asss" -> "ass": shrink 3+ repeats to one and to two
    foreach form in array array[
      token,
      regexp_replace(token, '(.)\1{2,}', '\1', 'g'),
      regexp_replace(token, '(.)\1{2,}', '\1\1', 'g')
    ] loop
      if form = any (blocked_words) then
        return 'language';
      end if;
      if exists (select 1 from unnest(blocked_stems) s where starts_with(form, s)) then
        return 'language';
      end if;
    end loop;
  end loop;

  if raw ~* '(https?://|www\.|\m[a-z0-9-]+\.(com|net|org|io|co|xyz|ru|ly|me|info|biz|link)\M)' then
    return 'link';
  end if;

  return null;
end;
$$;

comment on function public.idea_moderation_rule(text, text) is
  'Rule-based filter: ''language'', ''link'' or null. Mirrors src/utils/ideaModeration.js.';

-- ---------------------------------------------------------------------------
-- triggers
-- ---------------------------------------------------------------------------

create or replace function public.ideas_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  rule text;
begin
  new.created_at := now();
  new.updated_at := now();
  new.reason := null;
  new.merged_into := null;
  new.title := btrim(coalesce(new.title, ''));
  new.body := btrim(coalesce(new.body, ''));

  -- Admin adds an idea straight to the board: no credit, no moderation.
  if public.is_admin() and new.status is distinct from 'pending' then
    if new.status not in ('considering', 'planned', 'in_progress', 'shipped') then
      new.status := 'considering';
    end if;
    new.author_id := null;
    new.moderation_rule := null;
    return new;
  end if;

  if uid is null then
    raise exception 'idea_not_authenticated' using errcode = '42501';
  end if;

  new.author_id := uid;
  new.pro_key := null;

  if char_length(new.title) not between 8 and 80
     or char_length(new.body) not between 15 and 500 then
    raise exception 'idea_invalid_length'
      using errcode = '22023', hint = 'Title 8-80 characters, description 15-500.';
  end if;

  -- Serialises a user's concurrent suggestions; the count runs in ideas_after_insert.
  perform pg_advisory_xact_lock(hashtext('idea_credit'), hashtext(uid::text));

  -- Never blocks: an auto-rejected suggestion is stored and still spends its credit.
  rule := public.idea_moderation_rule(new.title, new.body);
  new.moderation_rule := rule;
  new.status := case when rule is null then 'pending' else 'auto_rejected' end;
  return new;
end;
$$;

create trigger ideas_before_insert
  before insert on public.ideas
  for each row
  execute function public.ideas_before_insert();

-- AFTER row triggers run once the statement is done, so a bulk insert of several
-- suggestions is counted in full (a BEFORE trigger would miss sibling rows).
create or replace function public.ideas_after_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  credit_limit integer;
  used integer;
begin
  if new.author_id is null then
    return null;
  end if;

  select case when p.plan = 'pro' then 10 else 1 end
    into credit_limit
    from public.profiles p
    where p.id = new.author_id;

  select count(*)
    into used
    from public.ideas i
    where i.author_id = new.author_id
      and i.created_at >= date_trunc('month', now() at time zone 'utc') at time zone 'utc';

  -- Auto-rejected suggestions count too (anti-troll deterrent).
  if used > coalesce(credit_limit, 1) then
    raise exception 'idea_credit_limit'
      using errcode = 'P0001', hint = 'Monthly suggestion credits are used up.';
  end if;

  return null;
end;
$$;

create trigger ideas_after_insert
  after insert on public.ideas
  for each row
  execute function public.ideas_after_insert();

create or replace function public.ideas_before_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at := now();

  if new.status = 'merged' and old.status is distinct from 'merged' then
    if not exists (
      select 1 from public.ideas t
      where t.id = new.merged_into
        and t.status in ('considering', 'planned', 'in_progress', 'shipped')
    ) then
      raise exception 'idea_merge_target_invalid' using errcode = '22023';
    end if;
    -- The author's interest becomes a vote on the target idea.
    if new.author_id is not null then
      insert into public.idea_votes (idea_id, user_id)
      values (new.merged_into, new.author_id)
      on conflict do nothing;
    end if;
  elsif old.status = 'pending'
     and new.status in ('considering', 'planned', 'in_progress', 'shipped')
     and new.author_id is not null then
    -- Approval: the author's interest counts as the first vote.
    insert into public.idea_votes (idea_id, user_id)
    values (new.id, new.author_id)
    on conflict do nothing;
  end if;

  return new;
end;
$$;

create trigger ideas_before_update
  before update on public.ideas
  for each row
  execute function public.ideas_before_update();

revoke all on function public.idea_moderation_rule(text, text) from public, anon, authenticated;
revoke all on function public.ideas_before_insert() from public, anon, authenticated;
revoke all on function public.ideas_after_insert() from public, anon, authenticated;
revoke all on function public.ideas_before_update() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- read helpers (counts only; voter ids never leave the database)
-- ---------------------------------------------------------------------------

create or replace function public.idea_vote_totals()
returns table (idea_id uuid, votes integer, pro_votes integer)
language sql
stable
security definer
set search_path = ''
as $$
  select
    v.idea_id,
    count(*)::integer,
    (count(*) filter (where p.plan = 'pro'))::integer
  from public.idea_votes v
  join public.ideas i on i.id = v.idea_id
  left join public.profiles p on p.id = v.user_id
  where i.status in ('considering', 'planned', 'in_progress', 'shipped')
     or public.is_admin()
  group by v.idea_id;
$$;

comment on function public.idea_vote_totals() is
  'Per-idea vote and Pro-vote counts for published ideas (all ideas for admins).';

revoke all on function public.idea_vote_totals() from public;
grant execute on function public.idea_vote_totals() to anon, authenticated;

create or replace function public.admin_idea_authors()
returns table (idea_id uuid, display_name text, plan text)
language sql
stable
security definer
set search_path = ''
as $$
  select i.id, p.display_name, p.plan
  from public.ideas i
  join public.profiles p on p.id = i.author_id
  where public.is_admin();
$$;

comment on function public.admin_idea_authors() is
  'Author name + plan per idea for the admin queue; empty for non-admins.';

revoke all on function public.admin_idea_authors() from public, anon;
grant execute on function public.admin_idea_authors() to authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.ideas enable row level security;
alter table public.idea_votes enable row level security;

create policy "ideas_select_published_anon"
  on public.ideas
  for select
  to anon
  using (status in ('considering', 'planned', 'in_progress', 'shipped'));

create policy "ideas_select_authenticated"
  on public.ideas
  for select
  to authenticated
  using (
    status in ('considering', 'planned', 'in_progress', 'shipped')
    or author_id = (select auth.uid())
    or (select public.is_admin())
  );

create policy "ideas_insert_authenticated"
  on public.ideas
  for insert
  to authenticated
  with check (
    (select public.is_active_profile())
    and (author_id = (select auth.uid()) or (select public.is_admin()))
  );

create policy "ideas_update_admin"
  on public.ideas
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "idea_votes_select_own"
  on public.idea_votes
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "idea_votes_insert_own"
  on public.idea_votes
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and (select public.is_active_profile())
    and exists (
      select 1 from public.ideas i
      where i.id = idea_id
        and i.status in ('considering', 'planned', 'in_progress', 'shipped')
    )
  );

create policy "idea_votes_delete_own"
  on public.idea_votes
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- Supabase grants everything by default; narrow to what the policies need.
revoke all on public.ideas from anon, authenticated;
revoke all on public.idea_votes from anon, authenticated;
grant select on public.ideas to anon, authenticated;
grant insert (title, body, status) on public.ideas to authenticated;
grant update (title, status, reason, merged_into, moderation_rule) on public.ideas to authenticated;
grant select, insert, delete on public.idea_votes to authenticated;
