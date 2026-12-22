-- Neu anmelden mit offener alter Paarung (20261225120000_rejoin.sql): das alte Spiel ist ungültig, beide finden sich sofort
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
create function pg_temp.as_player(u uuid, q text) returns jsonb language plpgsql as $$
declare r jsonb;
begin
  delete from game.rate_limits;
  perform pg_temp.login(u);
  execute 'select ' || q into r;
  perform pg_temp.logout();
  return r;
end $$;
do $g$ begin execute format('grant execute on all functions in schema %I to public', pg_my_temp_schema()::regnamespace); end $g$;

do $$
declare a uuid := pg_temp.player(); b uuid := pg_temp.player(); m uuid; r jsonb; again boolean;
  ask constant text := $q$api.queue_join('casual', 'head:kalle')$q$;
begin
  -- a lädt neu, b wird mit seinem alten Eintrag gepaart, dann meldet a sich neu an
  perform pg_temp.as_player(a, ask); perform pg_temp.as_player(b, ask);
  m := (pg_temp.as_player(b, 'api.queue_poll()')->>'match')::uuid;
  assert m is not null, 'gepaart';
  perform pg_temp.as_player(a, ask);
  assert pg_temp.as_player(b, format('api.match_status(%L)', m))->>'status' = 'void', 'b sieht das Ende der alten Paarung';
  assert not game.avoids(a, b), 'keine Sperre';
  assert (select count(*) from game.match_queue where player_id = a and match_id is null) = 1, 'a sucht';
  perform pg_temp.as_player(b, ask);
  r := pg_temp.as_player(b, 'api.queue_poll()');
  assert (r->>'matched')::boolean and (r->>'match')::uuid <> m, 'sofort wieder gepaart: ' || r::text;

  -- a weiß noch nichts und b meldet sich neu an: a behält seine Wartezeit
  update game.match_queue set enqueued_at = now() - interval '40 seconds', seen_at = now() - interval '1 second' where player_id = a;
  m := (r->>'match')::uuid;
  perform pg_temp.as_player(b, ask);
  assert (select status from game.matches where id = m) = 'void';
  r := pg_temp.as_player(a, 'api.queue_poll()');
  assert (r->>'matched')::boolean, 'a findet b wieder: ' || r::text;

  -- angepfiffen: neu anmelden ändert am Spiel nichts (sonst ließe sich eine Niederlage verhindern)
  m := (r->>'match')::uuid;
  perform pg_temp.as_player(a, format('api.match_started(%L)', m));
  perform pg_temp.as_player(a, ask);
  assert (select status from game.matches where id = m) = 'open', 'das Spiel zählt';
end $$;
rollback;
