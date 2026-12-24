-- Migration 20261228120000_stock_night2.sql: neue Inhalte liegen gesperrt bereit und lassen sich einzeln freigeben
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
declare u uuid; it text; proben text[] := array['shoes:dino', 'ball:donut', 'arena:winterdorf', 'head:schneemann'];
begin
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), true) returning id into u;
  perform pg_temp.login(u); perform api.me(); perform pg_temp.logout();
  perform game.book(u, 'coins', 50000, 'test'); update game.players set level = 30 where id = u;

  -- gesperrt, solange der Katalog den Inhalt nicht nennt
  foreach it in array proben loop
    assert exists (select 1 from game.items where id = it), it || ' liegt bereit';
    update game.items set active = false where id = it;
    assert pg_temp.kauf(u, it, 'stock-zu-' || it) = 'unknown_item', it || ' gesperrt nicht käuflich';
  end loop;

  -- einer frei: nur der ist käuflich
  update game.items set active = true where id = 'ball:donut';
  assert pg_temp.kauf(u, 'ball:donut', 'stock-auf-donut') = 'ok', 'freigegeben käuflich';
  assert exists (select 1 from game.inventory where player_id = u and item_id = 'ball:donut'), 'im Besitz';
  assert pg_temp.kauf(u, 'shoes:dino', 'stock-auf-dino') = 'unknown_item', 'die anderen bleiben gesperrt';
  raise notice 'Vorrat ok';
end $$;
rollback;
