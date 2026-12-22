-- Eigentore des Gegners (stats.gifted, 20261227140000_gifted_goals.sql): Spielstand, Sieg und Münzen zählen sie, Aufgaben,
-- Statistik, Meisterschaft und Hattrick nicht. Ohne gifted (alte Clients) wie bisher
begin;
create function pg_temp.login(u uuid) returns void language plpgsql as $$
begin perform set_config('request.jwt.claim.sub', u::text, true); execute 'set local role authenticated'; end $$;
create function pg_temp.logout() returns void language plpgsql as $$
begin execute 'reset role'; perform set_config('request.jwt.claim.sub', '', true); end $$;
create function pg_temp.play(k text, x jsonb) returns jsonb language sql as $$
  select api.report_cpu_match('{"mode":"cpu","won":true,"goals":3,"conceded":2,"duration":60,"head":"head:kalle","diff":1}'::jsonb || x, 'geschenkt-' || k)
$$;
do $g$ begin execute format('grant execute on all functions in schema %I to public', pg_my_temp_schema()::regnamespace); end $g$;
insert into auth.users (id, is_anonymous) values ('00000000-0000-0000-0000-000000002601', false);
do $$
declare u uuid := '00000000-0000-0000-0000-000000002601'; a jsonb; b jsonb;
begin
  perform pg_temp.login(u);
  a := pg_temp.play('a', '{"stats":{"gifted":2}}');
  assert not a->'achievements' @> '["hattrick"]', 'kein Hattrick mit geschenkten Toren: ' || (a->>'achievements');
  perform pg_temp.logout();
  assert (select (stats->>'goals')::int = 1 from game.progress where player_id = u), 'nur das eigene Tor in der Statistik';
  assert (select goals = 1 from game.heads where player_id = u and head_id = 'head:kalle'), 'und in der Meisterschaft';
  perform pg_temp.login(u);
  b := pg_temp.play('b', '{}');
  assert (a->>'coinsBeforeCap')::int = (b->>'coinsBeforeCap')::int, 'Münzen gleich';
  assert b->'achievements' @> '["hattrick"]', 'ohne gifted wie bisher: ' || (b->>'achievements');
  -- Spiele mit Freunden (20261225140000_friend_games.sql) bleiben: Belohnung wie online, geschenkte Tore zählen auch dort nicht
  b := pg_temp.play('d', '{"mode":"friend","stats":{"gifted":2}}');
  assert (b->>'coins')::int = 42 and (b->>'xp')::int = 40, 'Freunde-Spiel: ' || b::text;
  perform pg_temp.logout();
  assert (select (stats->>'goals')::int = 5 from game.progress where player_id = u), 'Statistik mit Freunde-Spiel';
  assert exists (select 1 from game.ledger where player_id = u and reason = 'match_friend'), 'als Freunde-Spiel gebucht';
  perform pg_temp.login(u);
  begin
    perform pg_temp.play('c', '{"stats":{"gifted":4}}');
    raise exception 'ASSERT: mehr geschenkt als gefallen';
  exception when others then
    if sqlerrm like 'ASSERT%' then raise; end if;
  end;
  begin
    perform pg_temp.play('e', '{"stats":{"gifted":-4}}');
    raise exception 'ASSERT: negativ geschenkt';
  exception when others then
    if sqlerrm like 'ASSERT%' then raise; end if;
  end;
  perform pg_temp.logout();
end $$;
rollback;
select 'gifted goals ok';
