-- Es läuft immer eine Saison (20261222120000_auto_season.sql): der Auftrag kopfball-season legt die nächste rechtzeitig an.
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
-- Ausgangslage: genau eine Saison (1), die in left_ endet
create function pg_temp.only_season(left_ interval) returns void language plpgsql as $$
begin
  delete from game.match_queue; delete from game.matches; delete from game.ratings; delete from game.pass_progress; delete from game.seasons;
  perform game.new_season();
  update game.seasons set starts_at = now() + left_ - interval '28 days', ends_at = now() + left_;
end $$;
-- vier gewertete Spiele in Saison 1 gegen verschiedene Gegner: eins fehlt bis zur Saison-Kiste
create function pg_temp.four_games(u uuid) returns void language plpgsql as $$
begin
  insert into game.ratings (player_id, season_id, mmr, games, wins) values (u, 1, 1000, 4, 2);
  insert into game.matches (mode, season_id, p1, p2, status, settled_at) select 'ranked', 1, u, pg_temp.player(), 'settled', now() from generate_series(1, 4);
end $$;
create function pg_temp.chests(u uuid) returns bigint language sql as $$
  select count(*) from game.chests where player_id = u and source = 'season' and ref = '1' $$;
do $g$ begin execute format('grant execute on all functions in schema %I to public', pg_my_temp_schema()::regnamespace); end $g$;

-- ---------- 1. Inhalt und Reihenfolge ----------
do $$
declare s game.seasons;
begin
  delete from game.matches; delete from game.ratings; delete from game.pass_progress; delete from game.seasons;
  assert game.new_season(true) = 1, 'leere Datenbank: erste Saison';
  select * into s from game.seasons;
  assert s.starts_at = now() and s.ends_at = now() + interval '28 days' and game.current_season() = 1, 'beginnt sofort, 28 Tage';
  assert game.new_season(true) is null, 'nicht fällig';
  for i in 2..8 loop assert game.new_season() = i, 'von Hand immer: ' || i; end loop;
  assert not exists (select 1 from game.seasons a join game.seasons b on b.id = a.id + 1 where a.ends_at <> b.starts_at), 'lückenlos';
  assert (select string_agg(coalesce(pass->8->'free'->>'item', pass->8->'free'->>'chest'), ',' order by id) from game.seasons)
    = 'arena:vulkan,arena:skate,arena:tiefsee,arena:backrooms,ball:galaxie,ball:iceout,ball:orakel,gold', 'letzte Stufe: Arena, dann Ball, danach Gold-Kiste';
  assert not exists (select 1 from game.seasons where jsonb_array_length(pass) <> 13), 'neun Stufen und vier mit Rahmen';
  assert game.season_frames('2026-12-24')->0->'free'->>'item' = 'frame:lichter' and game.season_frames('2027-06-24')->0->'free'->>'coins' = '200', 'Lichterkranz nur im Winter';
  assert not exists (select 1 from jsonb_array_elements(game.season_frames('2026-12-24')) t cross join lateral (values (t->'free'), (t->'premium')) r(v)
                      where not exists (select 1 from game.items where id = v->>'item' and active and meta->>'src' = 'pass')), 'Rahmen freigegeben';
  assert not exists (select 1 from game.seasons cross join jsonb_array_elements(pass) t cross join lateral (values (t->'free'), (t->'premium')) r(v)
                      where v ? 'item' and not exists (select 1 from game.items where id = v->>'item')), 'alle Gegenstände im Katalog';
  assert not has_function_privilege('anon', 'game.new_season(boolean)', 'execute')
     and not has_function_privilege('authenticated', 'game.new_season(boolean)', 'execute'), 'Spieler dürfen nicht';
end $$;

-- ---------- 2. Rechtzeitig, nahtlos, nur einmal ----------
do $$
begin
  perform pg_temp.only_season(interval '7 days 1 minute');
  assert game.new_season(true) is null, 'noch nicht fällig';
  update game.seasons set ends_at = now() + interval '7 days';
  assert game.new_season(true) = 2, 'fällig';
  assert game.new_season(true) is null, 'nur einmal';
  assert (select starts_at from game.seasons where id = 2) = now() + interval '7 days' and game.current_season() = 1, 'schließt an, alte läuft weiter';
  -- genau zum Ende der alten läuft die neue, ganz ohne weiteren Lauf
  update game.seasons set starts_at = starts_at - interval '7 days', ends_at = ends_at - interval '7 days';
  assert game.current_season() = 2, 'Übergang ohne Lücke';
end $$;

-- ---------- 3. Cron fiel 17 Tage aus ----------
do $$
declare u uuid := pg_temp.player(); v uuid := pg_temp.player(); w uuid := pg_temp.player(); m uuid;
begin
  perform pg_temp.only_season(interval '-17 days');
  perform pg_temp.four_games(u);
  insert into game.matches (mode, season_id, p1, p2, status, settled_at) values ('ranked', 1, v, u, 'settled', now());
  update game.ratings set games = 5 where player_id = u;
  -- in der Lücke gepaart (Suche lief beim Saisonende schon), eine Seite hat gemeldet: darf die Wartung nicht abbrechen
  insert into game.matches (mode, season_id, p1, p2, heads, created_at, p1_started_at, p2_started_at, report1) values ('ranked', null, v, w,
    '{"p1":{"head":"head:kalle","level":1},"p2":{"head":"head:kalle","level":1}}', now() - interval '20 minutes', now() - interval '20 minutes', now() - interval '20 minutes',
    jsonb_build_object('score', '[3,1]'::jsonb, 'duration', 90, 'forfeit', false, 'at', now() - interval '10 minutes')) returning id into m;
  assert game.new_season(true) = 2, 'fällig';
  assert game.current_season() = 2, 'neue Saison läuft sofort';
  perform game.maintenance();
  assert (select starts_at = now() and ends_at = now() + interval '28 days' from game.seasons where id = 2), 'beginnt jetzt, nicht in der Vergangenheit';
  assert (select status from game.matches where id = m) = 'void', 'Spiel ohne Saison verfällt';
  assert pg_temp.chests(u) = 1, 'Belohnung der alten Saison';
  perform game.maintenance(); perform game.new_season(true);
  assert pg_temp.chests(u) = 1 and (select count(*) from game.seasons) = 2, 'zweiter Lauf ändert nichts';
end $$;

-- ---------- 4. Von Hand vorgeplante Saison bleibt ----------
do $$
declare s game.seasons;
begin
  perform pg_temp.only_season(interval '1 day');
  insert into game.seasons (id, starts_at, ends_at, pass) values (2, now() + interval '1 day', now() + interval '11 days', '[{"points":0,"free":{"coins":1}}]') returning * into s;
  assert game.new_season(true) is null, 'nichts zusätzlich';
  update game.seasons set starts_at = starts_at - interval '5 days', ends_at = ends_at - interval '5 days';
  assert game.new_season(true) = 3, 'nach der vorgeplanten geht es weiter';
  assert (select pass = s.pass and ends_at = s.ends_at - interval '5 days' from game.seasons where id = 2), 'vorgeplante unverändert';
  assert (select starts_at from game.seasons where id = 3) = (select ends_at from game.seasons where id = 2), 'schließt an die vorgeplante an';
end $$;

-- ---------- 5. Saisonende während eines Ranked-Spiels ----------
do $$
declare a uuid := pg_temp.player(); b uuid := pg_temp.player(); mb jsonb; m uuid; r jsonb;
begin
  perform pg_temp.only_season(interval '1 day');
  perform game.new_season(true);
  perform pg_temp.four_games(a); perform pg_temp.four_games(b);
  perform pg_temp.login(a); perform api.queue_join('ranked', 'head:kalle'); perform pg_temp.logout();
  perform pg_temp.login(b); perform api.queue_join('ranked', 'head:kalle'); mb := api.queue_poll(); m := (mb->>'match')::uuid; perform api.match_started(m); perform pg_temp.logout();
  perform pg_temp.login(a); perform api.match_started(m); perform pg_temp.logout();
  update game.matches set created_at = now() - interval '3 minutes', p1_started_at = now() - interval '3 minutes', p2_started_at = now() - interval '3 minutes' where id = m;
  update game.seasons set starts_at = starts_at - interval '1 day 2 minutes', ends_at = ends_at - interval '1 day 2 minutes';
  assert game.current_season() = 2, 'neue Saison läuft';

  perform game.maintenance();
  assert (select rewarded_at from game.seasons where id = 1) is null and pg_temp.chests(a) = 0, 'Abrechnung wartet auf das Spiel';
  perform pg_temp.login(a); perform api.report_match(m, '{"score":[2,1],"duration":90}'); perform pg_temp.logout();
  perform pg_temp.login(b); r := api.report_match(m, '{"score":[2,1],"duration":90}'); perform pg_temp.logout();
  assert r->>'status' = 'settled', 'gewertet: ' || r::text;
  assert (select count(*) from game.ratings where player_id in (a, b) and season_id = 1 and games = 5) = 2, 'zählt für die alte Saison';
  assert not exists (select 1 from game.ratings where player_id in (a, b) and season_id = 2), 'nicht für die neue';
  perform game.maintenance(); perform game.maintenance();
  assert pg_temp.chests(a) = 1 and pg_temp.chests(b) = 1, 'das letzte Spiel zählt für die Kiste, einmal';
end $$;

-- Ein nie gemeldetes Spiel hält die Abrechnung nicht auf
do $$
declare a uuid := pg_temp.player();
begin
  perform pg_temp.only_season(interval '-1 hour');
  insert into game.matches (mode, season_id, p1, p2, created_at) values ('ranked', 1, a, pg_temp.player(), now() - interval '61 minutes');
  perform game.maintenance();
  assert (select rewarded_at from game.seasons where id = 1) is not null, 'abgerechnet';
end $$;

-- Strittige Spiele und solche beim Prüfdienst (bis zu 24 h offen) auch nicht
do $$
declare u uuid := pg_temp.player();
begin
  perform pg_temp.only_season(interval '-1 hour');
  perform pg_temp.four_games(u);
  insert into game.matches (mode, season_id, p1, p2, status, settled_at) values ('ranked', 1, u, pg_temp.player(), 'settled', now());
  update game.ratings set games = 5 where player_id = u;
  insert into game.matches (mode, season_id, p1, p2, status, created_at)
    select 'ranked', 1, u, pg_temp.player(), x, now() - interval '61 minutes' from unnest(array['disputed', 'review']) x;
  perform game.maintenance();
  assert (select rewarded_at from game.seasons where id = 1) is not null and pg_temp.chests(u) = 1, 'abgerechnet trotz strittiger Spiele';
  assert (select count(*) from game.matches where season_id = 1 and status in ('disputed', 'review')) = 2, 'Prüfung läuft weiter';
end $$;

-- ---------- 6. Abrechnung frühestens eine Minute nach Saisonende (Paarung genau um Mitternacht) ----------
do $$
begin
  perform pg_temp.only_season(interval '-59 seconds');
  perform game.maintenance();
  assert (select rewarded_at from game.seasons where id = 1) is null, 'noch nicht abgerechnet';
  update game.seasons set ends_at = now() - interval '61 seconds' where id = 1;
  perform game.maintenance();
  assert (select rewarded_at from game.seasons where id = 1) is not null, 'nach einer Minute abgerechnet';
end $$;

-- ---------- 7. Saison-Anlage und Wartung reißen sich nicht gegenseitig mit (zwei Aufträge) ----------
create function pg_temp.broken() returns trigger language plpgsql as $$ begin raise exception 'kaputt'; end $$;
do $$
declare season_job text := (select command from cron.job where jobname = 'kopfball-season'); failed boolean := false;
begin
  assert season_job is not null, 'eigener Auftrag';
  -- Saison-Anlage kaputt: Fehler kommt im Auftrag an (Log), die Wartung läuft und rechnet ab
  perform pg_temp.only_season(interval '-1 hour');
  create trigger broken before insert on game.seasons for each row execute function pg_temp.broken();
  begin execute season_job; exception when raise_exception then failed := true; end;
  assert failed, 'Fehler nicht verschluckt';
  perform game.maintenance();
  assert (select rewarded_at from game.seasons where id = 1) is not null, 'Wartung läuft trotzdem';
  drop trigger broken on game.seasons;
  -- Wartung kaputt: die nächste Saison kommt trotzdem
  create trigger broken before delete on game.match_queue for each statement execute function pg_temp.broken();
  failed := false;
  begin perform game.maintenance(); exception when raise_exception then failed := true; end;
  assert failed, 'Wartung bricht ab';
  execute season_job;
  assert game.current_season() = 2, 'Saison trotzdem angelegt';
end $$;
rollback;
