-- Migration 20261227180000_goalfx_shuffle.sql: goalfxs zum Anpfiff; Ausrüstung im Konto (api.set_prefs)
begin;
create function pg_temp.login(u uuid) returns void language plpgsql as $$
begin perform set_config('request.jwt.claim.sub', u::text, true); execute 'set local role authenticated'; end $$;
create function pg_temp.logout() returns void language plpgsql as $$
begin execute 'reset role'; perform set_config('request.jwt.claim.sub', '', true); end $$;
do $g$ begin execute format('grant execute on all functions in schema %I to public', pg_my_temp_schema()::regnamespace); end $g$;

do $$
declare u uuid; v uuid; c jsonb; e jsonb := '{"equip":{"goalfx":"goalfx:random","heads":{"kalle":{"goalfx":"goalfx:2"}},"at":5}}';
begin
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), false) returning id into u;
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), false) returning id into v;
  insert into game.inventory (player_id, item_id, source) select u, x, 'test' from unnest(array['goalfx:1', 'goalfx:2', 'goalfx:3', 'shoes:1']) x on conflict do nothing;

  -- nur Besessenes der passenden Art, Reihenfolge bleibt
  c := game.clean_cos(u, '{"goalfx":"goalfx:3","goalfxs":["goalfx:3","goalfx:9","shoes:1","goalfx:1","x",5,null]}');
  assert c->'goalfxs' = '["goalfx:3","goalfx:1"]' and c->>'goalfx' = 'goalfx:3', 'goalfxs: ' || c;
  assert not game.clean_cos(u, '{"goalfx":"goalfx:3"}') ? 'goalfxs', 'ohne Zufall wie bisher';
  assert not game.clean_cos(u, '{"goalfxs":["goalfx:9"]}') ? 'goalfxs', 'nichts Eigenes: Feld fehlt';
  foreach c in array array['{"goalfxs":"x"}', '{"goalfxs":{}}', '{"goalfxs":7}', '{}']::jsonb[] loop assert not game.clean_cos(u, c) ? 'goalfxs', 'keine Liste: ' || c; end loop;
  assert jsonb_array_length(game.clean_cos(u, jsonb_build_object('goalfxs', (select jsonb_agg('goalfx:1'::text) from generate_series(1, 50))))->'goalfxs') = 12, 'höchstens 12';

  -- Wahl steht im Konto und kommt mit dem vollen Stand zurück, nur im eigenen
  perform pg_temp.login(u); perform api.set_prefs(e); assert api.me()->'prefs' = e, 'zurück'; perform pg_temp.logout();
  perform pg_temp.login(v); assert api.me()->'prefs' = '{}', 'anderes Konto leer'; perform pg_temp.logout();
  raise notice 'Toranimation je Kopf ok';
end $$;
rollback;
