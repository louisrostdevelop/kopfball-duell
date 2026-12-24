-- Bälle zurück auf Vorrat (ausgeliefert, dann herausgenommen): Der Katalog sperrt sie, Besitz und Ausrüstung bleiben gültig
begin;
create function pg_temp.login(u uuid) returns void language plpgsql as $$
begin perform set_config('request.jwt.claim.sub', u::text, true); execute 'set local role authenticated'; end $$;
create function pg_temp.logout() returns void language plpgsql as $$
begin execute 'reset role'; perform set_config('request.jwt.claim.sub', '', true); end $$;
create function pg_temp.kauf(u uuid, item text, k text) returns text language plpgsql as $$
declare r jsonb;
begin
  perform pg_temp.login(u); r := api.buy_item(item, 'coins', k); perform pg_temp.logout(); return 'ok';
exception when others then return sqlerrm;
end $$;
do $g$ begin execute format('grant execute on all functions in schema %I to public', pg_my_temp_schema()::regnamespace); end $g$;

do $$
declare u uuid; neu uuid; it text; s jsonb;
  weg text[] := array['ball:planet', 'ball:hamster', 'ball:melone', 'ball:schneekugel', 'ball:wolle', 'ball:kokos', 'ball:kugelfisch', 'ball:saturn', 'ball:donut', 'ball:drachenei', 'ball:trank', 'ball:robo'];
begin
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), true) returning id into u;
  perform pg_temp.login(u); perform api.me(); perform pg_temp.logout();
  perform game.book(u, 'coins', 50000, 'test'); update game.players set level = 30 where id = u;

  foreach it in array weg loop
    -- Bälle gab es schon vor dem Vorrat (planet): dort legt sie keine Migration an, nur ein früherer Katalog
    insert into game.items (id, kind, rarity, price_coins, meta, active) values (it, 'ball', 'selten', 500, '{}', false) on conflict (id) do nothing;
    assert not (select active from game.items where id = it), it || ' ist gesperrt';
    assert pg_temp.kauf(u, it, 'rund-zu-' || it) = 'unknown_item', it || ' nicht käuflich';
  end loop;
  assert pg_temp.kauf(u, 'ball:neon', 'rund-neon-1') = 'ok', 'runde Bälle weiter käuflich';
  -- neue legt der Katalog selbst an, der Slime behält Kennung und Preis
  foreach it in array array['ball:lava', 'ball:totenkopf', 'ball:hai', 'ball:tiger', 'ball:blitz', 'ball:carbon', 'ball:camo', 'ball:streetball', 'ball:billard', 'ball:cyborg', 'ball:drachenauge', 'ball:slime'] loop
    assert pg_temp.kauf(u, it, 'rund-auf-' || it) = 'ok', it || ' käuflich';
  end loop;
  assert (select price_coins = 500 and rarity = 'selten' from game.items where id = 'ball:slime'), 'Slime wie bisher';

  -- wer einen hatte, behält ihn; der Zustand kommt weiter fehlerfrei
  perform game.give_item(u, 'ball:saturn', 'test');
  perform pg_temp.login(u); s := api.me(); perform pg_temp.logout();
  assert s->'items' ? 'ball:saturn' and s->'items' ? 'ball:neon', 'Besitz bleibt';

  -- lokaler Stand eines Gasts mit gesperrtem Ball: der Rest wird übernommen
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), true) returning id into neu;
  perform pg_temp.login(neu); perform api.me(); s := api.import_local('{"balls": ["klassik", "retro", "donut"]}'); perform pg_temp.logout();
  assert exists (select 1 from game.inventory where player_id = neu and item_id = 'ball:retro'), 'Übernahme';
  assert not exists (select 1 from game.inventory where player_id = neu and item_id = 'ball:donut'), 'Gesperrtes nicht';

  -- keine Belohnung verweist auf einen gesperrten Ball
  assert not exists (select 1 from game.seasons x where exists (select 1 from unnest(weg) w where x.pass::text like '%"' || w || '"%')), 'Saison-Pass';
  assert not exists (select 1 from game.achievement_defs where item = any (weg)), 'Erfolge';
  raise notice 'Runde Bälle ok';
end $$;
rollback;
