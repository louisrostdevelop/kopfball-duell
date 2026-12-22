-- Ranked gegen denselben Gegner (20261225130000_pair_points.sql): 100, 50, 25 %, dann 0; Gewinn und Verlust gleich
begin;
create function pg_temp.player() returns uuid language plpgsql as $$
declare u uuid;
begin
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), false) returning id into u;
  insert into game.ratings (player_id, season_id, mmr, games, wins) values (u, game.current_season(), 1000, 20, 10);
  return u;
end $$;
-- Spiel gewertet, liefert { p1, p2, pct }; vorher beide wieder auf 1000 (damit nur der Anteil zählt)
create function pg_temp.play(a uuid, b uuid, score jsonb, mode text default 'ranked') returns jsonb language plpgsql as $$
declare m uuid; r jsonb;
begin
  update game.ratings set mmr = 1000 where player_id in (a, b);
  insert into game.matches (mode, p1, p2, heads, season_id) values (mode, a, b, '{"p1":{"head":"head:kalle"},"p2":{"head":"head:kalle"}}', case when mode = 'ranked' then game.current_season() end) returning id into m;
  r := game.settle(m, score)->'result';
  if mode = 'ranked' then
    assert (select mmr from game.ratings where player_id = a) = 1000 + (r->'mmr'->>'p1')::int and (select mmr from game.ratings where player_id = b) = 1000 + (r->'mmr'->>'p2')::int, 'gebucht wie gemeldet';
  end if;
  return jsonb_build_array(r->'mmr'->'p1', r->'mmr'->'p2', r->'pairPct');
end $$;

do $$
declare a uuid := pg_temp.player(); b uuid := pg_temp.player(); c uuid := pg_temp.player(); d uuid := pg_temp.player(); r jsonb; i integer;
begin
  -- Casual zählt nicht mit und hat keinen Anteil
  assert pg_temp.play(a, b, '[1,0]', 'casual') = '[0, 0, null]';
  r := pg_temp.play(a, b, '[1,0]'); assert r = '[16, -16, 100]', '1. Spiel: ' || r::text;
  -- Seiten getauscht, anderer Sieger: gleiches Paar
  r := pg_temp.play(b, a, '[2,1]'); assert r = '[8, -8, 50]', '2. Spiel: ' || r::text;
  r := pg_temp.play(a, b, '[0,1]'); assert r = '[-4, 4, 25]', '3. Spiel: ' || r::text;
  for i in 4..6 loop r := pg_temp.play(a, b, '[5,0]'); assert r = '[0, 0, 0]', i || '. Spiel: ' || r::text; end loop;
  -- andere Gegner voll
  r := pg_temp.play(a, c, '[1,0]'); assert r = '[16, -16, 100]', 'anderer Gegner: ' || r::text;
  -- nach 24 h wieder voll
  update game.matches set created_at = created_at - interval '25 hours' where b in (p1, p2);
  r := pg_temp.play(a, b, '[1,0]'); assert r = '[16, -16, 100]', 'nach 24 h: ' || r::text;
  -- ungültige Spiele zählen nicht
  insert into game.matches (mode, season_id, p1, p2, status) select 'ranked', game.current_season(), c, d, 'void' from generate_series(1, 3);
  r := pg_temp.play(c, d, '[1,0]'); assert r = '[16, -16, 100]', 'ungültige zählen nicht: ' || r::text;
  -- Neuling: der Anteil gilt zusätzlich, der Verlierer verliert nur nach dem Anteil
  update game.ratings set games = 5 where player_id = d;
  r := pg_temp.play(c, d, '[1,0]'); assert r = '[4, -8, 50]', 'Neuling: ' || r::text;
end $$;
rollback;
