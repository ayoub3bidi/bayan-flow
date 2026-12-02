-- Ideas board: RLS, credits, lengths and moderation (pgTAP).
-- Run against a local stack: `supabase test db`. Never against the shared project.
-- The moderation cases mirror src/utils/ideaModeration.cases.json
-- (ideaModeration.sqlParity.test.js checks they stay in sync).

begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

-- a: free, b: free, c: pro, d: admin, e: banned, f: free (bulk insert), g: free (plan per idea)
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@ideas.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@ideas.test'),
  ('00000000-0000-0000-0000-00000000000c', 'c@ideas.test'),
  ('00000000-0000-0000-0000-00000000000d', 'd@ideas.test'),
  ('00000000-0000-0000-0000-00000000000e', 'e@ideas.test'),
  ('00000000-0000-0000-0000-00000000000f', 'f@ideas.test'),
  ('00000000-0000-0000-0000-000000000010', 'g@ideas.test');
update public.profiles set plan = 'pro' where id = '00000000-0000-0000-0000-00000000000c';
update public.profiles set is_admin = true where id = '00000000-0000-0000-0000-00000000000d';
update public.profiles set is_banned = true where id = '00000000-0000-0000-0000-00000000000e';

-- ---------------------------------------------------------------- anon
set local role anon;
select is((select count(*)::int from public.ideas), 8, 'anon sees the 8 seeded ideas');
select throws_ok(
  $$ insert into public.ideas (title, body) values ('Anonymous idea here', 'Anonymous body text here') $$,
  '42501', null, 'anon cannot suggest'
);
reset role;

-- ---------------------------------------------------------------- user a
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

select lives_ok(
  $$ insert into public.ideas (title, body, status)
     values ('Recursion tree view', 'Show each recursive call as a tree node.', 'considering') $$,
  'a forged status is accepted but overridden'
);
select is(
  (select status from public.ideas where title = 'Recursion tree view'),
  'pending', 'forged status forced to pending'
);
select is(
  (select author_id from public.ideas where title = 'Recursion tree view'),
  '00000000-0000-0000-0000-00000000000a'::uuid, 'author forced to the caller'
);
select throws_ok(
  $$ insert into public.ideas (title, body, author_id)
     values ('Pretend to be b here', 'Trying to write as someone else.', '00000000-0000-0000-0000-00000000000b') $$,
  '42501', null, 'author_id is not client-writable'
);
select throws_ok(
  $$ insert into public.ideas (title, body) values ('Second idea this month', 'Free plan only has one credit.') $$,
  'P0001', 'idea_credit_limit', 'free plan: second suggestion in a month fails'
);
select is((select count(*)::int from public.idea_votes), 0, 'a sees no votes yet');
select throws_ok(
  $$ insert into public.idea_votes (idea_id, user_id)
     values ((select id from public.ideas where title = 'Recursion tree view'), '00000000-0000-0000-0000-00000000000a') $$,
  '42501', null, 'cannot vote on a pending idea, even your own'
);
select throws_ok(
  $$ update public.profiles set is_admin = true where id = '00000000-0000-0000-0000-00000000000a' $$,
  '42501', null, 'users cannot make themselves admin'
);
reset role;

-- ---------------------------------------------------------------- user b
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);

select throws_ok(
  $$ insert into public.ideas (title, body) values ('Short', 'Long enough description text.') $$,
  '22023', 'idea_invalid_length', 'title under 8 characters fails'
);
select throws_ok(
  $$ insert into public.ideas (title, body) values ('Valid title here', 'too short') $$,
  '22023', 'idea_invalid_length', 'description under 15 characters fails'
);
select lives_ok(
  $$ insert into public.ideas (title, body) values ('this app is sh1t lol', 'f u c k algorithms honestly') $$,
  'profanity is stored, not blocked'
);
select is(
  (select status || '/' || moderation_rule from public.ideas where title = 'this app is sh1t lol'),
  'auto_rejected/language', 'profanity is auto-rejected with its rule'
);
select throws_ok(
  $$ insert into public.ideas (title, body) values ('A clean idea after all', 'Now I have a real suggestion.') $$,
  'P0001', 'idea_credit_limit', 'an auto-rejected suggestion spent the credit'
);
select is(
  (select count(*)::int from public.ideas where title = 'Recursion tree view'),
  0, 'b cannot see a''s pending idea'
);
select lives_ok(
  $$ insert into public.idea_votes (idea_id, user_id)
     select id, '00000000-0000-0000-0000-00000000000b' from public.ideas where pro_key = 'presentation' $$,
  'b upvotes a published idea'
);
select throws_ok(
  $$ insert into public.idea_votes (idea_id, user_id)
     select id, '00000000-0000-0000-0000-00000000000b' from public.ideas where pro_key = 'presentation' $$,
  '23505', null, 'one vote per user per idea'
);
select throws_ok(
  $$ insert into public.idea_votes (idea_id, user_id)
     select id, '00000000-0000-0000-0000-00000000000a' from public.ideas where pro_key = 'quizExam' $$,
  '42501', null, 'cannot vote as someone else'
);
update public.ideas set status = 'shipped' where pro_key = 'export';
select is(
  (select count(*)::int from public.admin_idea_authors()), 0, 'admin_idea_authors is empty for non-admins'
);
reset role;

select is(
  (select status from public.ideas where pro_key = 'export'), 'considering', 'non-admin update changes nothing'
);

-- ---------------------------------------------------------------- user a sees own votes only
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
select is((select count(*)::int from public.idea_votes), 0, 'a cannot read b''s votes');
select is(
  (select votes from public.idea_vote_totals() t join public.ideas i on i.id = t.idea_id where i.pro_key = 'presentation'),
  1, 'totals expose the count'
);
reset role;

-- ---------------------------------------------------------------- pro user c + bulk insert
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}', true);
select throws_ok(
  $$ insert into public.ideas (title, body)
     select 'Pro idea number ' || g, 'A description that is long enough.' from generate_series(1, 11) g $$,
  'P0001', 'idea_credit_limit', 'pro: 11 in one statement fails'
);
select lives_ok(
  $$ insert into public.ideas (title, body)
     select 'Pro idea number ' || g, 'A description that is long enough.' from generate_series(1, 10) g $$,
  'pro: 10 suggestions a month'
);
select lives_ok(
  $$ insert into public.idea_votes (idea_id, user_id)
     select id, '00000000-0000-0000-0000-00000000000c' from public.ideas where pro_key = 'presentation' $$,
  'c upvotes'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000f","role":"authenticated"}', true);
select throws_ok(
  $$ insert into public.ideas (title, body)
     select 'Free bulk idea ' || g, 'A description that is long enough.' from generate_series(1, 2) g $$,
  'P0001', 'idea_credit_limit', 'free: a bulk insert cannot bypass the credit'
);
reset role;

set local role anon;
select is(
  (select votes || '/' || pro_votes from public.idea_vote_totals() t join public.ideas i on i.id = t.idea_id where i.pro_key = 'presentation'),
  '2/1', 'anon sees vote and Pro-vote counts'
);
select is(
  (select count(*)::int from public.ideas where status not in ('considering', 'planned', 'in_progress', 'shipped')),
  0, 'anon never sees unpublished ideas'
);
reset role;

-- ---------------------------------------------------------------- banned user e
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000e","role":"authenticated"}', true);
select throws_ok(
  $$ insert into public.ideas (title, body) values ('Banned user idea', 'Should never be stored at all.') $$,
  '42501', null, 'banned users cannot suggest'
);
select throws_ok(
  $$ insert into public.idea_votes (idea_id, user_id)
     select id, '00000000-0000-0000-0000-00000000000e' from public.ideas where pro_key = 'blocks' $$,
  '42501', null, 'banned users cannot vote'
);
reset role;

-- ---------------------------------------------------------------- admin d
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000d","role":"authenticated"}', true);
select is(
  (select count(*)::int from public.ideas where title = 'Recursion tree view'), 1, 'admin sees pending ideas'
);
select ok(
  (select count(*) from public.admin_idea_authors()) > 0, 'admin sees authors'
);
update public.ideas set status = 'considering', title = 'Recursion tree view (approved)'
  where title = 'Recursion tree view';
select throws_ok(
  $$ update public.ideas set status = 'merged', merged_into = (select id from public.ideas where title like 'Pro idea number 1' limit 1)
     where title = 'this app is sh1t lol' $$,
  '22023', 'idea_merge_target_invalid', 'cannot merge into an unpublished idea'
);
update public.ideas set status = 'pending', moderation_rule = null where title = 'this app is sh1t lol';
update public.ideas set status = 'merged', merged_into = (select id from public.ideas where pro_key = 'comparison')
  where title = 'this app is sh1t lol';
update public.ideas set status = 'rejected', reason = 'Out of scope for now' where title = 'Pro idea number 2';
update public.ideas set status = 'planned' where pro_key = 'export';
select lives_ok(
  $$ insert into public.ideas (title, body, status) values ('Admin idea', '', 'planned') $$,
  'admin adds an idea directly'
);
reset role;

select is(
  (select count(*)::int from public.idea_votes v join public.ideas i on i.id = v.idea_id
    where i.title = 'Recursion tree view (approved)' and v.user_id = '00000000-0000-0000-0000-00000000000a'),
  1, 'approval turns the author''s interest into a vote'
);
select is(
  (select count(*)::int from public.idea_votes v join public.ideas i on i.id = v.idea_id
    where i.pro_key = 'comparison' and v.user_id = '00000000-0000-0000-0000-00000000000b'),
  1, 'merge moves the author''s vote to the target'
);
select is((select status from public.ideas where pro_key = 'export'), 'planned', 'admin changes status');
select is(
  (select coalesce(author_id::text, 'none') || '/' || status from public.ideas where title = 'Admin idea'),
  'none/planned', 'admin-added idea has no author and spends no credit'
);
select is(
  (select reason from public.ideas where title = 'Pro idea number 2'), 'Out of scope for now', 'reject stores the reason'
);

-- author c still sees the rejected idea with its reason; b does not
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}', true);
select is((select status from public.ideas where title = 'Pro idea number 2'), 'rejected', 'author sees own rejected idea');
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
select is((select count(*)::int from public.ideas where title = 'Pro idea number 2'), 0, 'others never see rejected ideas');
reset role;

-- ---------------------------------------------------------------- free / pro per idea
select is(
  (select count(*)::int from public.ideas where pro_key is not null and is_pro),
  8, 'seeded /pro features are marked Pro'
);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000010","role":"authenticated"}', true);
select lives_ok(
  $$ insert into public.ideas (title, body, is_pro)
     values ('Team classroom seats', 'Let a teacher invite a whole class at once.', true) $$,
  'a suggester can propose Pro'
);
select is(
  (select is_pro from public.ideas where title = 'Team classroom seats'),
  true, 'the suggested plan is kept'
);
update public.ideas set is_pro = false where title = 'Team classroom seats';
select is(
  (select is_pro from public.ideas where title = 'Team classroom seats'),
  true, 'a non-admin cannot change the plan'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000d","role":"authenticated"}', true);
update public.ideas set is_pro = false where title = 'Team classroom seats';
select is(
  (select is_pro from public.ideas where title = 'Team classroom seats'),
  false, 'an admin can change the plan'
);
reset role;

-- ---------------------------------------------------------------- moderation parity
select is(public.idea_moderation_rule('this app is shit', ''), 'language'::text, 'moderation: this app is shit');
select is(public.idea_moderation_rule('F U C K this', ''), 'language'::text, 'moderation: F U C K this');
select is(public.idea_moderation_rule('f.u.c.k', ''), 'language'::text, 'moderation: f.u.c.k');
select is(public.idea_moderation_rule('fuuuuuck', ''), 'language'::text, 'moderation: fuuuuuck');
select is(public.idea_moderation_rule('sh1t', ''), 'language'::text, 'moderation: sh1t');
select is(public.idea_moderation_rule('a$$hole', ''), 'language'::text, 'moderation: a$$hole');
select is(public.idea_moderation_rule('quel connard', ''), 'language'::text, 'moderation: quel connard');
select is(public.idea_moderation_rule('enculés', ''), 'language'::text, 'moderation: enculés');
select is(public.idea_moderation_rule('MERDE', ''), 'language'::text, 'moderation: MERDE');
select is(public.idea_moderation_rule('wtf is this', ''), 'language'::text, 'moderation: wtf is this');
select is(public.idea_moderation_rule('Feedback', 'your app is shit, fix it'), 'language'::text, 'moderation: Feedback');
select is(public.idea_moderation_rule('Add a class diagram view', ''), null::text, 'moderation: Add a class diagram view');
select is(public.idea_moderation_rule('Assess my sorting skills with a quiz', ''), null::text, 'moderation: Assess my sorting skills with a quiz');
select is(public.idea_moderation_rule('Shiitake? no, Shift + arrow keys to step', ''), null::text, 'moderation: Shiitake? no, Shift + arrow keys to step');
select is(public.idea_moderation_rule('Dickens-style storytelling for algorithms', ''), null::text, 'moderation: Dickens-style storytelling for algorithms');
select is(public.idea_moderation_rule('Show the cocktail shaker sort', ''), null::text, 'moderation: Show the cocktail shaker sort');
select is(public.idea_moderation_rule('Compare as many algorithms as possible', ''), null::text, 'moderation: Compare as many algorithms as possible');
select is(public.idea_moderation_rule('Une vue condensée des étapes', ''), null::text, 'moderation: Une vue condensée des étapes');
select is(public.idea_moderation_rule('Bubble sort sucks on big inputs, show why', ''), null::text, 'moderation: Bubble sort sucks on big inputs, show why');
select is(public.idea_moderation_rule('Pros and cons of each sort', ''), null::text, 'moderation: Pros and cons of each sort');
select is(public.idea_moderation_rule('Recursion tree view', 'Show each recursive call as a tree node.'), null::text, 'moderation: Recursion tree view');
select is(public.idea_moderation_rule('Cheap followers', 'visit www.spam.ru now'), 'link'::text, 'moderation: Cheap followers');
select is(public.idea_moderation_rule('Promo', 'go to bestdeals.com today'), 'link'::text, 'moderation: Promo');
select is(public.idea_moderation_rule('Spam', 'see https://example.org/x'), 'link'::text, 'moderation: Spam');
select is(public.idea_moderation_rule('Node.js examples', 'Show the code in Node.js too.'), null::text, 'moderation: Node.js examples');
select is(public.idea_moderation_rule('عرض شجرة الاستدعاءات', 'أريد رؤية كل استدعاء كعقدة.'), null::text, 'moderation: عرض شجرة الاستدعاءات');

select * from finish();
rollback;
