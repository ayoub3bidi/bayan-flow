-- Learning path progress: RLS, insert-only grants, format check and row cap (pgTAP).
-- Run against a local stack: `supabase test db`. Never against the shared project.

begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'a@progress.test'),
  ('00000000-0000-0000-0000-0000000000b1', 'b@progress.test');

-- ---------------------------------------------------------------- anon
set local role anon;
select throws_ok(
  $$ insert into public.learning_progress (user_id, node_id)
     values ('00000000-0000-0000-0000-0000000000a1', 'sorting.bubbleSort') $$,
  '42501', null, 'anon cannot write progress'
);
reset role;

-- ---------------------------------------------------------------- user a
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}', true);

select lives_ok(
  $$ insert into public.learning_progress (user_id, node_id)
     values ('00000000-0000-0000-0000-0000000000a1', 'sorting.bubbleSort') $$,
  'a can mark own node done'
);
select lives_ok(
  $$ insert into public.learning_progress (user_id, node_id)
     values ('00000000-0000-0000-0000-0000000000a1', 'sorting.bubbleSort')
     on conflict do nothing $$,
  'repeat completion is a no-op'
);
select lives_ok(
  $$ insert into public.learning_progress (user_id, node_id)
     values ('00000000-0000-0000-0000-0000000000a1', 'lesson.bigO') $$,
  'lesson ids are accepted'
);
select throws_ok(
  $$ insert into public.learning_progress (user_id, node_id)
     values ('00000000-0000-0000-0000-0000000000b1', 'sorting.mergeSort') $$,
  '42501', null, 'a cannot write progress for b'
);
select throws_ok(
  $$ insert into public.learning_progress (user_id, node_id)
     values ('00000000-0000-0000-0000-0000000000a1', 'not a node; drop table') $$,
  '23514', null, 'malformed node ids are rejected'
);
select throws_ok(
  $$ update public.learning_progress set completed_at = now() where node_id = 'lesson.bigO' $$,
  '42501', null, 'progress cannot be edited'
);
select throws_ok(
  $$ delete from public.learning_progress where node_id = 'lesson.bigO' $$,
  '42501', null, 'progress cannot be deleted by the client'
);
select is((select count(*)::int from public.learning_progress), 2, 'a sees own 2 rows');

-- Fill up to the cap (2 existing + 98 = 100), then one more must fail.
select lives_ok(
  $$ insert into public.learning_progress (user_id, node_id)
     select '00000000-0000-0000-0000-0000000000a1', 'fake.node' || chr(65 + i / 26) || chr(65 + i % 26)
     from generate_series(0, 97) as i $$,
  'a can store up to 100 rows'
);
select throws_ok(
  $$ insert into public.learning_progress (user_id, node_id)
     values ('00000000-0000-0000-0000-0000000000a1', 'sorting.heapSort') $$,
  'P0001', 'learning_progress_limit', 'row 101 is refused'
);
select lives_ok(
  $$ insert into public.learning_progress (user_id, node_id)
     values ('00000000-0000-0000-0000-0000000000a1', 'sorting.bubbleSort')
     on conflict do nothing $$,
  'repeat completion still works at the cap'
);
reset role;

-- ---------------------------------------------------------------- user b
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b1","role":"authenticated"}', true);
select is((select count(*)::int from public.learning_progress), 0, 'b sees none of a''s rows');
reset role;

-- ---------------------------------------------------------------- account deletion
delete from auth.users where id = '00000000-0000-0000-0000-0000000000a1';
select is(
  (select count(*)::int from public.learning_progress
   where user_id = '00000000-0000-0000-0000-0000000000a1'),
  0, 'deleting the user cascades'
);

select * from finish();
rollback;
