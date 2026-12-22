-- Fehlender Anpfiff (20261223130000_kickoff.sql): schützt nicht vor der Niederlage und zählt dann für die Ranked-Pause;
-- wer nie verbunden war und abbricht, verliert nichts und bekommt keine Pause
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
    p1_seen_at = p1_seen_at - make_interval(secs => s), p2_seen_at = p2_seen_at - make_interval(secs => s),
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
declare a uuid; b uuid; m uuid; r jsonb; c uuid; won jsonb := '{"score":[3,0],"duration":80,"forfeit":true}'; norm jsonb := '{"score":[3,0],"duration":80}'; opps uuid[];
begin
  -- Gast meldet seinen Anpfiff nie und geht beim 3:0: verloren, ob „Gegner weg“ oder normales Ergebnis gemeldet wird
  foreach r in array array[won, norm] loop
    a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b);
    perform pg_temp.start(a, m); perform pg_temp.pass_time(m, 90);
    r := pg_temp.report(a, m, r); assert r->>'status' = 'waiting', r::text;
    perform pg_temp.pass_time(m, 300); perform game.maintenance();
    assert pg_temp.st(m) = 'settled' and pg_temp.mmr(a) = 1016 and pg_temp.mmr(b) = 984, 'Sieg trotz fehlendem Anpfiff: ' || pg_temp.st(m);
  end loop;
  -- umgekehrt ebenso: der Host schweigt
  a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b);
  perform pg_temp.start(b, m); perform pg_temp.pass_time(m, 90); perform pg_temp.report(b, m, '{"score":[0,3],"duration":80,"forfeit":true}');
  perform pg_temp.pass_time(m, 300); perform game.maintenance();
  assert pg_temp.mmr(b) = 1016 and pg_temp.mmr(a) = 984, 'Host ohne Anpfiff verliert';
  -- eigener Anpfiff ging verloren, der Gegner hatte angepfiffen und haut ab: Sieg
  a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b);
  perform pg_temp.start(b, m); perform pg_temp.pass_time(m, 90); perform pg_temp.report(a, m, won);
  perform pg_temp.pass_time(m, 300); perform game.maintenance();
  assert pg_temp.mmr(a) = 1016, 'verlorener eigener Anpfiff kostet den Sieg nicht';

  -- Abbruch mitten im Spiel (Anpfiff nie gemeldet) geht nicht mehr
  a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b);
  perform pg_temp.start(a, m); perform pg_temp.pass_time(m, 50);
  r := pg_temp.abort(b, m); assert r->>'err' = 'too_late', 'Abbruch nach 50 s Spielzeit: ' || r::text;

  -- Nie verbunden: der Gegner behauptet Anpfiff und Sieg, der ehrliche Client bricht nach 37 s ab: nichts verloren
  a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b);
  perform pg_temp.start(a, m); perform pg_temp.pass_time(m, 37); perform pg_temp.report(a, m, '{"score":[3,0],"duration":30,"forfeit":true}');
  r := pg_temp.abort(b, m); assert r->>'status' = 'void', 'Abbruch trotz behauptetem Sieg: ' || r::text;
  perform pg_temp.pass_time(m, 300); perform game.maintenance();
  assert pg_temp.st(m) = 'void' and pg_temp.mmr(b) = 1000, 'nie verbunden: nichts verloren';
  -- App beim Suchen geschlossen, Paarung nie abgeholt: nichts verloren, zählt auch nicht für die Pause
  a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b, false);
  perform pg_temp.start(b, m); perform pg_temp.pass_time(m, 90); perform pg_temp.report(b, m, '{"score":[0,3],"duration":80,"forfeit":true}');
  perform pg_temp.pass_time(m, 300); perform game.maintenance();
  assert pg_temp.st(m) = 'void' and pg_temp.mmr(a) = 1000 and pg_temp.mmr(b) = 1000, 'Paarung nie abgeholt: verfällt';
  assert game.match_strike((select x from game.matches x where id = m), 1) is null, 'und zählt nicht';
  -- keiner hat angepfiffen, der Host bricht wegen schlechter Verbindung ab: zählt für niemanden
  a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b); perform pg_temp.abort(a, m);
  assert game.match_strike((select x from game.matches x where id = m), 1) is null and game.match_strike((select x from game.matches x where id = m), 2) is null, 'Abbruch vor dem Anpfiff zählt nicht';
  -- spätes Ergebnis des Schweigenden reicht als Beweis, dass er dabei war: kein fehlender Anpfiff
  a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b);
  perform pg_temp.start(a, m); perform pg_temp.pass_time(m, 100); perform pg_temp.report(a, m, norm); r := pg_temp.report(b, m, norm);
  assert r->>'status' = 'settled' and game.match_strike((select x from game.matches x where id = m), 2) is null, 'beide melden: normal gewertet';

  -- Drei Konten behaupten nur den Anpfiff und verbinden nie: der Ehrliche bricht jedes Mal rechtzeitig ab, keine Pause.
  -- Auch dann nicht, wenn sie dazu ein Ergebnis melden
  c := pg_temp.player(); opps := array[pg_temp.player(), pg_temp.player(), pg_temp.player()];
  for i in 1..12 loop
    a := opps[i % 3 + 1]; m := pg_temp.pair(a, c);
    perform pg_temp.start(a, m); perform pg_temp.pass_time(m, 30);
    if i > 6 then r := pg_temp.report(a, m, '{"score":[3,0],"duration":25,"forfeit":true}'); assert r->>'status' = 'waiting', r::text; end if;
    r := pg_temp.abort(c, m); assert r->>'status' = 'void', r::text;
    assert game.match_strike((select x from game.matches x where id = m), 2) is null, 'rechtzeitiger Abbruch: kein Eintrag';
    assert pg_temp.can_rank(c), 'keine Pause nach Abbruch ' || i;
  end loop;
  assert pg_temp.mmr(c) = 1000, 'und nichts verloren';

  -- Häufung: Anpfiff nie gemeldet, nicht abgebrochen und so verloren; Pause nach 5 gegen verschiedene Gegner
  c := pg_temp.player();
  for i in 1..5 loop
    assert pg_temp.can_rank(c), 'noch keine Pause vor Spiel ' || i;
    a := pg_temp.player(); m := pg_temp.pair(a, c);
    perform pg_temp.start(a, m); perform pg_temp.pass_time(m, 90); perform pg_temp.report(a, m, won);
    perform pg_temp.pass_time(m, 300); perform game.maintenance();
    assert pg_temp.st(m) = 'settled' and game.match_strike((select x from game.matches x where id = m), 2) = 'kickoff', 'gewertet und gezählt';
  end loop;
  assert not pg_temp.can_rank(c), 'fünfmal ohne Anpfiff verloren: Pause';
  assert pg_temp.can_rank(a), 'sein Gegner nicht';

  -- Abbruch-Frist: bis 45 s nach dem Abholen (ABORT_MS in js/app/netcode.js), danach nicht mehr
  a := pg_temp.player(); b := pg_temp.player(); m := pg_temp.pair(a, b);
  perform pg_temp.start(a, m); perform pg_temp.pass_time(m, 44);
  r := pg_temp.abort(b, m); assert r->>'status' = 'void', 'Abbruch nach 44 s: ' || r::text;
end $$;
rollback;
