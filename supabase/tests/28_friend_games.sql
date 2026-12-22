-- Spiele mit Freunden (20261225140000_friend_games.sql): Belohnung, gemeinsame Grenzen, keine Bestenliste; Tagesaufgaben wie im Spiel
begin;
create function pg_temp.login(u uuid) returns void language plpgsql as $$
begin perform set_config('request.jwt.claim.sub', u::text, true); execute 'set local role authenticated'; end $$;
create function pg_temp.logout() returns void language plpgsql as $$
begin execute 'reset role'; perform set_config('request.jwt.claim.sub', '', true); end $$;
create function pg_temp.expect_error(stmt text, want text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'ASSERT: kein Fehler bei: %', stmt;
exception when others then
  if sqlerrm like 'ASSERT:%' then raise; end if;
  if sqlstate <> want and sqlerrm <> want then raise exception 'ASSERT: falscher Fehler bei % -> % %', stmt, sqlstate, sqlerrm; end if;
end $$;
create function pg_temp.play(k text, won boolean, x jsonb default '{}') returns jsonb language sql as $$
  select api.report_cpu_match(jsonb_build_object('mode', 'friend', 'won', won, 'goals', case when won then 3 else 1 end, 'conceded', case when won then 1 else 3 end,
    'duration', 90, 'head', 'head:kalle', 'diff', 1) || x, 'freund-key-' || k)
$$;
-- Aufgaben als "id:n:Belohnung"
create function pg_temp.short(d date) returns text language sql security definer as $$
  select string_agg((x->>'id') || ':' || (x->>'n') || ':' || (x->>'reward'), ' ' order by o) from jsonb_array_elements(game.daily_tasks(d)) with ordinality t(x, o)
$$;
do $g$ begin execute format('grant execute on all functions in schema %I to public', pg_my_temp_schema()::regnamespace); end $g$;

do $$
declare u uuid; v uuid; r jsonb; r2 jsonb; c0 bigint; k int; e record;
begin
  -- Dieselben Aufgaben wie dailyTaskList in js/core/economy.js (tests/sim/profile.test.mjs prüft diese Zeilen gegen das Spiel)
  for e in select * from (values
    ('2026-12-22', 'supers:5:50 online:1:70 wins:2:65'),
    ('2026-12-25', 'pus:3:50 headGoals:3:65 stomps:3:55'),
    ('2026-12-31', 'cupRound:2:65 headGoals:3:65 supers:3:50'),
    ('2027-01-01', 'pus:5:50 headGoals:3:65 stomps:2:55'),
    ('2027-02-28', 'headGoals:2:65 online:1:70 cupRound:2:65'),
    ('2027-07-04', 'wins:2:65 pus:5:50 hard:1:80'),
    ('2028-02-29', 'headGoals:2:65 hard:1:80 pus:5:50'),
    ('2030-10-10', 'goals:8:50 hard:1:80 stomps:3:55')
  ) t(d, want) loop
    assert pg_temp.short(e.d::date) = e.want, e.d || ': ' || pg_temp.short(e.d::date);
  end loop;

  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), true) returning id into u;
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), true) returning id into v;
  perform pg_temp.login(u);
  r := api.me();
  assert (r->>'friendGames')::boolean and jsonb_array_length(r->'tasks') = 3, 'Stand sagt es der Seite, Aufgaben gleich dabei';
  perform pg_temp.logout();
  -- feste Aufgaben für den Test
  update game.progress set tasks = '[{"id":"online","n":1,"prog":0,"done":false,"reward":70},{"id":"supers","n":3,"prog":0,"done":false,"reward":50},{"id":"hard","n":1,"prog":0,"done":false,"reward":80}]',
    weekly = jsonb_set(weekly, '{list}', '[{"id":"online","n":3,"prog":0,"done":false,"reward":120}]') where player_id = u;

  -- Drei Niederlagen bringen einen neuen Spieler auf Level 2
  perform pg_temp.login(u);
  r := pg_temp.play('a1', false, '{"stats":{"supers":2,"headGoals":1}}');
  assert (r->>'coins')::int = 15 and (r->>'xp')::int = 40 and (r->>'headXp')::int = 30, 'Niederlage: ' || r::text;
  assert r->'tasksDone'->0->>'id' = 'online' and r->'state'->'tasks'->1->>'prog' = '2', 'Aufgaben: ' || (r->'state'->'tasks')::text;
  perform pg_temp.play('a2', false);
  r := pg_temp.play('a3', false);
  assert (r->'state'->>'level')::int = 2 and r->'levelUps' = '[2]', 'Level 2 nach drei Spielen';
  assert r->'state'->'weekly'->'list'->0->>'done' = 'true', 'Wochenaufgabe Online';
  r2 := pg_temp.play('a3', false); assert r2 = r, 'gleiche Meldung nur einmal';
  r := pg_temp.play('a4', true, '{"facts":["cup","longshot"]}');
  assert (r->>'coins')::int = 42 and (r->>'xp')::int = 40 and (r->>'headXp')::int = 60, 'Sieg: ' || r::text;
  assert r->'achievements' ?& array['firstwin', 'online', 'hattrick', 'longshot'] and not r->'achievements' ? 'cup', 'Erfolge: ' || (r->'achievements')::text;
  perform pg_temp.logout();
  assert (select (stats->>'games')::int = 4 and (stats->>'goals')::int = 6 and (stats->>'wins')::int = 1 from game.progress where player_id = u), 'Statistik';
  assert (select games = 4 and wins = 1 from game.heads where player_id = u and head_id = 'head:kalle'), 'Kopf';
  assert (select count(*) from game.ledger where player_id = u and reason = 'match_friend') = 4, 'Buchungen';
  assert not exists (select 1 from game.scores where player_id = u) and not exists (select 1 from game.ratings where player_id = u), 'keine Bestenliste, keine Wertung';
  assert (select coins from game.wallets where player_id = u) = (select sum(delta) from game.ledger where player_id = u and currency = 'coins'), 'Ledger = Kontostand';

  -- Plausibilität wie gegen den Computer
  perform pg_temp.login(u);
  perform pg_temp.expect_error($q$select pg_temp.play('b1', true, '{"duration":5}')$q$, 'implausible');
  perform pg_temp.expect_error($q$select pg_temp.play('b2', true, '{"conceded":3}')$q$, 'implausible');
  perform pg_temp.expect_error($q$select pg_temp.play('b3', true, '{"head":"head:kaiser"}')$q$, 'head_not_owned');
  perform pg_temp.logout();
  -- Zeitkonto: mehr Spielzeit als echte Zeit geht nicht
  update game.progress set cpu_credit = 60, last_cpu_at = now() where player_id = u;
  perform pg_temp.login(u); perform pg_temp.expect_error($q$select pg_temp.play('b4', true)$q$, 'implausible'); perform pg_temp.logout();

  -- Ein Topf mit den Computer-Spielen: ab 360 Münzen ein Fünftel, ab 900 oder 80 Spielen nichts
  update game.progress set cpu_credit = 5400, cap_day = game.today(), cap_cpu_coins = 360 where player_id = v;
  perform pg_temp.login(v);
  r := pg_temp.play('c1', true); assert (r->>'coins')::int = 8 and (r->>'xp')::int = 20 and (r->>'coinsBeforeCap')::int = 42, 'nach dem Deckel: ' || r::text;
  perform pg_temp.logout();
  assert (select cap_cpu_coins = 368 and cap_matches = 1 from game.progress where player_id = v), 'zählt im gemeinsamen Topf';
  update game.progress set cap_cpu_coins = 900 where player_id = v; perform pg_temp.login(v);
  r := pg_temp.play('c2', true); assert (r->>'coins')::int = 0 and (r->>'xp')::int = 0 and (r->>'capReached')::boolean, 'harte Grenze';
  perform pg_temp.logout(); update game.progress set cap_cpu_coins = 0, cap_matches = 80 where player_id = v; perform pg_temp.login(v);
  r := pg_temp.play('c3', true); assert (r->>'coins')::int = 0 and (r->>'capReached')::boolean, 'Spiele je Tag';
  perform pg_temp.logout();
end $$;
rollback;
