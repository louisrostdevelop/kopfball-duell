-- Spieler der Chrome-Erweiterung (20261221120000_extension_players.sql): Kennzeichen durch first_visit mit
-- src "chrome-extension", auch wenn der Besuch nicht mehr zählt; nie im Live-Verlauf, aber in allen Summen. Im Verlauf
-- erscheint nur, wer seine Herkunft gemeldet hat (first_visit oder visit).
begin;
create function pg_temp.login(u uuid) returns void language plpgsql as $$
begin perform set_config('request.jwt.claim.sub', coalesce(u::text, ''), true); execute 'set local role authenticated'; end $$;
create function pg_temp.logout() returns void language plpgsql as $$
begin execute 'reset role'; perform set_config('request.jwt.claim.sub', '', true); end $$;
create function pg_temp.user(anon boolean default true) returns uuid language sql as $$
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), anon) returning id $$;
do $g$ begin execute format('grant execute on all functions in schema %I to public', pg_my_temp_schema()::regnamespace); end $g$;

-- ext: neu über die Erweiterung; web: nur Webseite; both: erst Webseite, dann Erweiterung; old: altes Konto;
-- late: Webseite, Meldung kommt erst nach dem ersten Spiel
create temp table ids (k text primary key, id uuid);
grant all on ids to public;
insert into ids select k, pg_temp.user(k <> 'adm') from unnest(array['adm', 'ext', 'web', 'both', 'old', 'late']) k;
insert into game.admins select id from ids where k = 'adm';
create function pg_temp.id(k text) returns uuid language sql as $$ select id from ids where ids.k = $1 $$;
create function pg_temp.track(k text, kind text, data jsonb) returns jsonb language plpgsql as $$
declare r jsonb;
begin perform pg_temp.login(pg_temp.id(k)); r := api.track(kind, data); perform pg_temp.logout(); return r; end $$;
create function pg_temp.flag(k text) returns boolean language sql as $$ select used_extension from game.players where id = pg_temp.id(k) $$;
create function pg_temp.in_feed(k text) returns boolean language plpgsql as $$
declare r jsonb; n text := game.feed_name(pg_temp.id(k));
begin
  perform pg_temp.login(pg_temp.id('adm')); r := api.admin_feed(null, 200); perform pg_temp.logout();
  return exists (select 1 from jsonb_array_elements(r->'items') x where x->>'player' = n);
end $$;
create function pg_temp.stats() returns jsonb language plpgsql as $$
declare r jsonb;
begin perform pg_temp.login(pg_temp.id('adm')); r := api.admin_stats(7); perform pg_temp.logout(); return r; end $$;

do $$
declare r jsonb; s0 jsonb; s1 jsonb;
begin
  update game.players set created_at = now() - interval '40 days' where id = pg_temp.id('old');

  assert pg_temp.track('web', 'first_visit', '{"ref":"google"}')->>'stored' = 'true';
  assert pg_temp.track('both', 'first_visit', '{"ref":"direct","src":"post1"}')->>'stored' = 'true';
  perform pg_temp.track('both', 'match_start', '{"mode":"cpu"}');
  perform pg_temp.track('old', 'visit', '{}');
  assert not pg_temp.flag('web') and not pg_temp.flag('both') and not pg_temp.flag('old'), 'Webseite: kein Kennzeichen';
  assert pg_temp.in_feed('web') and pg_temp.in_feed('both') and pg_temp.in_feed('old'), 'Webseite: im Verlauf';
  -- frisches Konto, bevor sich die Erweiterung gemeldet hat: weder mit Konto noch Spiel noch Online-Spiel im Verlauf
  perform pg_temp.track('ext', 'match_start', '{"mode":"daily"}');
  perform pg_temp.track('late', 'match_start', '{"mode":"cpu"}');
  insert into game.matches (p1, p2, mode) values (pg_temp.id('ext'), pg_temp.id('web'), 'casual');
  assert not pg_temp.flag('ext') and not pg_temp.in_feed('ext'), 'ohne Meldung nicht im Verlauf';
  assert not pg_temp.in_feed('late') and pg_temp.in_feed('web'), 'Webseite: erst mit Meldung, andere unberührt';
  perform pg_temp.track('late', 'visit', '{}');
  assert pg_temp.in_feed('late'), 'Webseite: mit visit im Verlauf, auch rückwirkend';
  s0 := pg_temp.stats();

  assert pg_temp.track('ext', 'first_visit', '{"ref":"direct","src":"chrome-extension"}')->>'stored' = 'true', 'erster Besuch zählt';
  r := pg_temp.track('both', 'first_visit', '{"ref":"direct","src":"chrome-extension"}');
  assert r->>'stored' = 'false', 'zweiter first_visit zählt nicht';
  r := pg_temp.track('old', 'first_visit', '{"ref":"direct","src":"chrome-extension"}');
  assert r->>'stored' = 'false', 'altes Konto: first_visit zählt nicht';
  assert pg_temp.flag('ext') and pg_temp.flag('both') and pg_temp.flag('old'), 'Kennzeichen auch ohne gezählten Besuch';
  assert (select data->>'src' from game.events where player_id = pg_temp.id('both') and kind = 'first_visit') = 'post1', 'Herkunft bleibt die erste';

  -- danach auf der Webseite: Kennzeichen bleibt
  perform pg_temp.track('both', 'first_visit', '{"ref":"google"}');
  perform pg_temp.track('both', 'match_end', '{"mode":"cpu","done":true}');
  assert pg_temp.flag('both'), 'bleibt gesetzt';
  assert not pg_temp.in_feed('ext') and not pg_temp.in_feed('both') and not pg_temp.in_feed('old'), 'nie im Verlauf, auch rückwirkend';
  assert pg_temp.in_feed('web') and not pg_temp.flag('web'), 'andere unberührt';

  s1 := pg_temp.stats();
  assert s1->'kpi'->'active' = s0->'kpi'->'active' and s1->'kpi'->'new' = s0->'kpi'->'new', 'aktiv und neu: weiter mitgezählt';
  assert s1->'funnel'->'created' = s0->'funnel'->'created' and s1->'funnel'->'finished' = to_jsonb((s0->'funnel'->>'finished')::integer + 1), 'Trichter zählt mit';
  assert exists (select 1 from jsonb_array_elements(s1->'sources') x where x->>'src' = 'chrome-extension' and (x->>'new')::integer = 1), 'Herkunft als Summe';
  raise notice 'Kennzeichen, Verlauf, Summen ok';
end $$;

-- ungültige Meldung setzt nichts, niemand ändert das Kennzeichen selbst
do $$
begin
  begin perform pg_temp.track('web', 'first_visit', '{"src":"chrome-extension"}'); raise exception 'ASSERT: ohne ref angenommen';
  exception when others then if sqlerrm like 'ASSERT:%' then raise; end if; end;
  perform pg_temp.logout();
  assert not pg_temp.flag('web'), 'ungültig: kein Kennzeichen';
  assert not has_column_privilege('authenticated', 'game.players', 'used_extension', 'update'), 'nicht selbst änderbar';
end $$;
rollback;
