-- Austragen genau beim Paaren (20261224120000_leave_match.sql): Spiel ungültig, der andere sucht weiter, keine Sperre;
-- 15 min nur nach schlechter Messung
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
-- a wartet (Host), b wird gepaart und weiß es; a nur mit a_polls
create function pg_temp.pair(a uuid, b uuid, a_polls boolean) returns uuid language plpgsql as $$
declare r jsonb;
begin
  delete from game.match_queue; delete from game.mm_avoid;
  perform pg_temp.as_player(a, $q$api.queue_join('casual', 'head:kalle')$q$);
  update game.match_queue set enqueued_at = now() - interval '40 seconds' where player_id = a;
  perform pg_temp.as_player(b, $q$api.queue_join('casual', 'head:kalle')$q$);
  r := pg_temp.as_player(b, 'api.queue_poll()');
  assert (r->>'matched')::boolean and r->>'role' = 'guest', 'gepaart: ' || r::text;
  if a_polls then r := pg_temp.as_player(a, 'api.queue_poll()'); assert (r->>'matched')::boolean, 'Host weiß es'; end if;
  return (r->>'match')::uuid;
end $$;
create function pg_temp.st(m uuid) returns text language sql as $$ select status from game.matches where id = m $$;
do $g$ begin execute format('grant execute on all functions in schema %I to public', pg_my_temp_schema()::regnamespace); end $g$;

do $$
declare a uuid := pg_temp.player(); b uuid := pg_temp.player(); c uuid := pg_temp.player(); m uuid; r jsonb;
begin
  -- Der Wartende bricht ab, ohne von der Paarung zu wissen: ungültig, der Gast sieht es, keine Sperre, keiner in der Schlange
  m := pg_temp.pair(a, b, false);
  r := pg_temp.as_player(a, 'api.queue_leave()');
  assert (r->>'left')::boolean and pg_temp.st(m) = 'void', 'ungültig: ' || r::text;
  assert pg_temp.as_player(b, format('api.match_status(%L)', m))->>'status' = 'void', 'Gast sieht es';
  assert not game.avoids(a, b), 'keine Sperre';
  assert not exists (select 1 from game.match_queue where player_id in (a, b)), 'beide raus (der Gast meldet sich neu an)';
  assert game.match_strike((select x from game.matches x where id = m), 1) is null and game.match_strike((select x from game.matches x where id = m), 2) is null, 'zählt für niemanden';
  -- gleich danach finden sich die beiden wieder
  perform pg_temp.as_player(a, $q$api.queue_join('casual', 'head:kalle')$q$); perform pg_temp.as_player(b, $q$api.queue_join('casual', 'head:kalle')$q$);
  assert (pg_temp.as_player(b, 'api.queue_poll()')->>'matched')::boolean, 'wieder gepaart';

  -- Der Gast geht, bevor der Wartende von der Paarung weiß: der bleibt mit seiner Wartezeit in der Schlange
  m := pg_temp.pair(a, b, false);
  perform pg_temp.as_player(b, 'api.queue_leave()');
  assert pg_temp.st(m) = 'void';
  r := pg_temp.as_player(a, 'api.queue_poll()');
  assert r->>'matched' = 'false' and (r->>'waited')::integer >= 40, 'sucht weiter: ' || r::text;
  perform pg_temp.as_player(c, $q$api.queue_join('casual', 'head:kalle')$q$);
  assert (pg_temp.as_player(c, 'api.queue_poll()')->>'matched')::boolean, 'und findet den Nächsten';

  -- Selbst angepfiffen: Austragen ändert nichts mehr (sonst ließe sich eine Niederlage verhindern)
  m := pg_temp.pair(a, b, true);
  perform pg_temp.as_player(a, format('api.match_started(%L)', m));
  perform pg_temp.as_player(a, 'api.queue_leave()');
  assert pg_temp.st(m) = 'open', 'nach dem eigenen Anpfiff läuft es weiter';
  -- Gegenseite hat angepfiffen, 50 s vorbei: zu spät, wie beim Abbruch
  update game.matches set created_at = now() - interval '50 seconds', p1_seen_at = now() - interval '50 seconds', p2_seen_at = now() - interval '50 seconds' where id = m;
  perform pg_temp.as_player(b, 'api.queue_leave()');
  assert pg_temp.st(m) = 'open', 'mitten im Spiel nicht';
  -- nicht in der Schlange: kein Fehler
  delete from game.match_queue;
  assert (pg_temp.as_player(a, 'api.queue_leave()')->>'left')::boolean;

  -- Abbruch mit Grund: Sperre nur nach schlechter Messung (15 min), nach gescheiterter Verbindung 1 min, sonst keine
  m := pg_temp.pair(a, b, true); r := pg_temp.as_player(b, format('api.match_abort(%L, ''away'')', m));
  assert r->>'status' = 'void' and not game.avoids(a, b), 'weg: keine Sperre ' || r::text;
  m := pg_temp.pair(a, b, true); perform pg_temp.as_player(b, format('api.match_abort(%L, ''connect'')', m));
  assert (select until - now() from game.mm_avoid) = interval '1 minute', 'keine Verbindung: 1 min';
  m := pg_temp.pair(a, b, true); perform pg_temp.as_player(b, format('api.match_abort(%L, ''ping'')', m));
  assert (select until - now() from game.mm_avoid) = interval '15 minutes', 'schlechte Messung: 15 min';
  m := pg_temp.pair(a, b, true); perform pg_temp.as_player(b, format('api.match_abort(%L)', m));
  assert (select until - now() from game.mm_avoid) = interval '15 minutes', 'alte Seite ohne Grund: wie bisher';
  m := pg_temp.pair(a, b, true);
  assert pg_temp.as_player(c, format('api.match_abort(%L, ''gone'')', m))->>'err' = 'unknown_match', 'Fremde nicht';
end $$;
rollback;
