-- Beide melden „Gegner weg“ (20261223120000_both_gone.sql): ungültig statt Sieg für den Führenden; Ranked-Pause bei Häufung
begin;
create function pg_temp.login(u uuid) returns void language plpgsql as $$
begin perform set_config('request.jwt.claim.sub', u::text, true); execute 'set local role authenticated'; end $$;
create function pg_temp.logout() returns void language plpgsql as $$
begin execute 'reset role'; perform set_config('request.jwt.claim.sub', '', true); end $$;
create function pg_temp.player() returns uuid language plpgsql as $$
declare u uuid;
begin
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), false) returning id into u;
  update game.players set level = 6 where id = u;
  insert into game.ratings (player_id, season_id, mmr, games, wins) values (u, 1, 1000, 10, 5);
  return u;
end $$;
-- Aufruf als Spieler u; Fehler kommen als Text zurück ({"err": Grund})
create function pg_temp.as_player(u uuid, q text) returns jsonb language plpgsql as $$
declare r jsonb;
begin
  delete from game.rate_limits;
  perform pg_temp.login(u);
  begin execute 'select ' || q into r; exception when others then r := jsonb_build_object('err', sqlerrm); end;
  perform pg_temp.logout();
  return r;
end $$;
-- a und b suchen Ranked und werden gepaart (a wartet, ist Host); b holt die Paarung mit der Suche ab, a mit a_polls
create function pg_temp.pair(a uuid, b uuid, a_polls boolean default true) returns uuid language plpgsql as $$
declare r jsonb;
begin
  delete from game.match_queue; delete from game.mm_avoid;
  assert pg_temp.as_player(a, $q$api.queue_join('ranked', 'head:kalle')$q$) ? 'queued', 'Host sucht';
  assert pg_temp.as_player(b, $q$api.queue_join('ranked', 'head:kalle')$q$) ? 'queued', 'Gast sucht';
  r := pg_temp.as_player(b, 'api.queue_poll()');
  assert (r->>'matched')::boolean and r->>'role' = 'guest', 'gepaart: ' || r::text;
  if a_polls then perform pg_temp.as_player(a, 'api.queue_poll()'); end if;
  return (r->>'match')::uuid;
end $$;
create function pg_temp.start(u uuid, m uuid) returns jsonb language sql as $$ select pg_temp.as_player(u, format('api.match_started(%L)', m)) $$;
create function pg_temp.report(u uuid, m uuid, r jsonb) returns jsonb language sql as $$ select pg_temp.as_player(u, format('api.report_match(%L, %L)', m, r)) $$;
create function pg_temp.abort(u uuid, m uuid) returns jsonb language sql as $$ select pg_temp.as_player(u, format('api.match_abort(%L)', m)) $$;
-- Zeit vergehen lassen: alles an diesem Spiel um s Sekunden zurückdatieren
create function pg_temp.pass_time(m uuid, s integer) returns void language sql as $$
  update game.matches mt set created_at = created_at - make_interval(secs => s), p1_started_at = p1_started_at - make_interval(secs => s), p2_started_at = p2_started_at - make_interval(secs => s),
    report1 = case when report1 is null then null else report1 || jsonb_build_object('at', (report1->>'at')::timestamptz - make_interval(secs => s)) end,
    report2 = case when report2 is null then null else report2 || jsonb_build_object('at', (report2->>'at')::timestamptz - make_interval(secs => s)) end
   where id = m
$$;
create function pg_temp.st(m uuid) returns text language sql as $$ select status from game.matches where id = m $$;
create function pg_temp.mmr(u uuid) returns integer language sql as $$ select mmr from game.ratings where player_id = u and season_id = 1 $$;
create function pg_temp.can_rank(u uuid) returns boolean language plpgsql as $$
declare r jsonb := pg_temp.as_player(u, $q$api.queue_join('ranked', 'head:kalle')$q$);
begin
  delete from game.match_queue;
  assert r ? 'queued' or r->>'err' = 'cooldown', r::text;
  return r ? 'queued';
end $$;
do $g$ begin execute format('grant execute on all functions in schema %I to public', pg_my_temp_schema()::regnamespace); end $g$;

do $$
declare a uuid; b uuid; m uuid; r jsonb; honest uuid; cutter uuid; gone10 jsonb := '{"score":[1,0],"duration":40,"forfeit":true}'; gone01 jsonb := '{"score":[0,1],"duration":40,"forfeit":true}';
  gone00 jsonb := '{"score":[0,0],"duration":40,"forfeit":true}'; k integer; opps uuid[];
begin
  -- Führender (Host, 1:0) kappt nur die Spielverbindung, beide melden „Gegner weg“ mit gleichem Stand
  a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b);
  perform pg_temp.start(a, m); perform pg_temp.start(b, m); perform pg_temp.pass_time(m, 60);
  r := pg_temp.report(a, m, gone10); assert r->>'status' = 'waiting', r::text;
  r := pg_temp.report(b, m, gone10); assert r->>'status' = 'void', 'beide weg: ungültig ' || r::text;
  assert pg_temp.mmr(a) = 1000 and pg_temp.mmr(b) = 1000, 'keine Wertung';
  -- auch mit verschiedenem Stand (letztes Tor kam nicht mehr an) ungültig, nicht strittig
  a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b);
  perform pg_temp.start(a, m); perform pg_temp.start(b, m); perform pg_temp.pass_time(m, 60);
  perform pg_temp.report(b, m, gone10); r := pg_temp.report(a, m, '{"score":[1,1],"duration":40,"forfeit":true}');
  assert r->>'status' = 'void', 'verschiedener Stand: ungültig ' || r::text;

  -- meldet nur einer „Gegner weg“, gewinnt er nach der Wartezeit weiterhin
  a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b);
  perform pg_temp.start(a, m); perform pg_temp.start(b, m); perform pg_temp.pass_time(m, 60);
  perform pg_temp.report(b, m, gone10); perform pg_temp.pass_time(m, 300); perform game.maintenance();
  assert pg_temp.st(m) = 'settled' and pg_temp.mmr(b) = 1016 and pg_temp.mmr(a) = 984, 'einseitig: Sieg für den, der geblieben ist';

  -- ein nachgeschobener Anpfiff der Gegenseite macht „Gegner weg“ nicht ungültig
  a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b);
  perform pg_temp.start(a, m); perform pg_temp.pass_time(m, 60); perform pg_temp.start(b, m);
  r := pg_temp.report(a, m, gone10); assert r->>'status' = 'waiting', 'später Anpfiff der Gegenseite: ' || r::text;
  -- ohne jeden Anpfiff zählt „Gegner weg“ nicht
  a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b); perform pg_temp.pass_time(m, 60);
  r := pg_temp.report(a, m, gone10); assert r->>'err' = 'implausible', r::text;

  -- Häufung: wer immer im Rückstand kappt, bekommt nach 5 Spielen gegen verschiedene Gegner die Pause; die Führenden nicht
  cutter := pg_temp.player();
  for i in 1..5 loop
    assert pg_temp.can_rank(cutter), 'noch keine Pause vor Spiel ' || i;
    b := pg_temp.player(); m := pg_temp.pair(cutter, b);
    perform pg_temp.start(cutter, m); perform pg_temp.start(b, m); perform pg_temp.pass_time(m, 60);
    perform pg_temp.report(cutter, m, gone01); perform pg_temp.report(b, m, gone01);
    assert pg_temp.st(m) = 'void';
  end loop;
  assert not pg_temp.can_rank(cutter), 'fünfmal im Rückstand gekappt: Pause';
  assert game.match_strike((select x from game.matches x where id = m), 2) is null, 'der Führende zählt nicht';
  assert pg_temp.can_rank(b), 'sein Gegner darf weitersuchen';
  -- meldet er sich selbst als führend, passen die Meldungen nicht: zählt trotzdem
  assert game.match_strike((select x from game.matches x where id = m), 1) = 'gone';
  update game.matches set report1 = '{"score":[3,0],"forfeit":true}' where id = m;
  assert game.match_strike((select x from game.matches x where id = m), 1) = 'gone', 'erfundene Führung schützt nicht';

  -- schlechtes Netz: viele Abbrüche in Führung, vier sonst: keine Pause. Auch nicht bei vielen gegen denselben Gegner
  honest := pg_temp.player();
  for i in 1..12 loop
    insert into game.matches (p1, p2, mode, status, report1, report2, p1_started_at, p2_started_at)
    select honest, pg_temp.player(), 'ranked', 'void', g, g, now(), now() from (select case when i <= 8 then gone10 else gone01 end) x (g);
  end loop;
  assert pg_temp.can_rank(honest), 'schlechtes Netz: keine Pause';
  -- Gleichstand hat keiner verloren: Abrisse beim 0:0 zählen für niemanden, auch nicht gegen lauter verschiedene Gegner
  honest := pg_temp.player();
  for i in 1..10 loop
    b := pg_temp.player(); m := pg_temp.pair(honest, b);
    perform pg_temp.start(honest, m); perform pg_temp.start(b, m); perform pg_temp.pass_time(m, 60);
    perform pg_temp.report(honest, m, gone00); perform pg_temp.report(b, m, gone00);
    assert pg_temp.st(m) = 'void';
  end loop;
  assert pg_temp.can_rank(honest), 'zehn Abrisse beim 0:0: keine Pause';
  assert game.match_strike((select x from game.matches x where id = m), 1) is null and game.match_strike((select x from game.matches x where id = m), 2) is null, 'Gleichstand zählt für keinen';
  -- einen Gleichstand nur zu behaupten hilft nicht: nach der anderen Meldung lag er zurück
  update game.matches set report1 = '{"score":[1,1],"forfeit":true}', report2 = gone01 where id = m;
  assert game.match_strike((select x from game.matches x where id = m), 1) = 'gone', 'erfundener Gleichstand schützt nicht';

  -- nur ein oder zwei Gegner: Pause erst ab 8 Spielen am Tag, dann aber doch
  foreach k in array array[1, 2] loop
    honest := pg_temp.player(); opps := array[pg_temp.player(), pg_temp.player()];
    insert into game.matches (p1, p2, mode, status, report1, report2, p1_started_at, p2_started_at) select honest, opps[i % k + 1], 'ranked', 'void', gone01, gone01, now(), now() from generate_series(1, 7) i;
    assert pg_temp.can_rank(honest), 'sieben gegen ' || k || ': keine Pause';
    insert into game.matches (p1, p2, mode, status, report1, report2, p1_started_at, p2_started_at) values (honest, opps[1], 'ranked', 'void', gone01, gone01, now(), now());
    assert not pg_temp.can_rank(honest), 'acht gegen ' || k || ': Pause';
  end loop;

  -- alle Wege zusammen: 2-mal nicht synchron, 2-mal gekappt, 1-mal strittig
  cutter := pg_temp.player();
  insert into game.matches (p1, p2, mode, status, report1, report2, p1_started_at, p2_started_at)
  select cutter, pg_temp.player(), 'ranked', s, r1, r2, now(), now() from (values ('void', '{"desync":"self"}'::jsonb, '{"desync":"peer"}'::jsonb), ('void', '{"desync":"self"}', null),
    ('void', gone01, gone01), ('void', gone01, gone01)) v (s, r1, r2);
  assert pg_temp.can_rank(cutter), 'vier: noch keine Pause';
  insert into game.matches (p1, p2, mode, status, report1, report2, p1_started_at, p2_started_at) values (cutter, pg_temp.player(), 'ranked', 'disputed', '{"score":[2,0]}', '{"score":[0,2]}', now(), now());
  assert not pg_temp.can_rank(cutter), 'gemischt fünf: Pause';
  -- „nicht synchron“ gemeldet, den eigenen Anpfiff aber nie: zählt trotzdem
  insert into game.matches (p1, p2, mode, status, report1, report2, p2_started_at) values (pg_temp.player(), pg_temp.player(), 'ranked', 'void', '{"desync":"self"}', '{"desync":"peer"}', now()) returning id into m;
  assert game.match_strike((select x from game.matches x where id = m), 1) = 'desync', 'desync ohne Anpfiff zählt';
end $$;
rollback;
