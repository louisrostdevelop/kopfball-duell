-- =====================================================================================
-- Es läuft immer eine Saison: der Auftrag kopfball-season (ganz unten) legt die nächste 7 Tage vor dem Ende der letzten an.
-- Einzige Stelle mit den Pass-Stufen; supabase/ops/new-season.sql, deploy.sh, restore.sh und seed.sql rufen sie auf.
-- =====================================================================================

-- Nächste Saison: 28 Tage, direkt nach der letzten (oder ab jetzt, wenn die schon vorbei ist). Gibt die Nummer zurück.
-- only_if_due: nur, wenn die letzte geplante Saison in weniger als 7 Tagen endet, sonst null. Von Hand vorgeplante zählen mit.
-- Pass-Stufen: Punkte und Belohnungen für Gratis- und Premium-Stufe (Rahmen: frame:pass-net/-turf/-flood/-neon gratis,
-- -pixel/-flame Premium) ({"coins":n} | {"gems":n} | {"item":"art:id"} | {"chest":"bronze|silver|gold|legend"}).
-- Letzte Stufe (950 Punkte, gratis): die neue Arena dieser Saison (ARENAS mit season in js/content/config.js, danach im
-- Shop); gibt es für die Saison keine, eine Gold-Kiste.
create or replace function game.new_season(only_if_due boolean default false) returns integer
language plpgsql security definer set search_path = '' as $$
declare n integer; last_end timestamptz;
begin
  -- Gleichzeitige Aufrufe nacheinander: der zweite sieht die Saison des ersten
  perform pg_advisory_xact_lock(hashtext('game.new_season'));
  select coalesce(max(id), 0) + 1, max(ends_at) into n, last_end from game.seasons;
  if only_if_due and last_end > now() + interval '7 days' then return null; end if;
  insert into game.seasons (id, starts_at, ends_at, pass)
  select n, st, st + interval '28 days',
    '[{"points":0,"free":{"coins":50},"premium":{"gems":30}},
      {"points":60,"free":{"item":"frame:pass-net"},"premium":{"gems":30}},
      {"points":140,"free":{"chest":"bronze"},"premium":{"chest":"gold"}},
      {"points":240,"free":{"coins":150},"premium":{"item":"frame:pass-pixel"}},
      {"points":360,"free":{"item":"frame:pass-turf"},"premium":{"chest":"gold"}},
      {"points":500,"free":{"chest":"silver"},"premium":{"item":"ball:gold"}},
      {"points":650,"free":{"item":"frame:pass-flood"},"premium":{"gems":100}},
      {"points":800,"free":{"item":"frame:pass-neon"},"premium":{"item":"frame:pass-flame"}}]'::jsonb
    || jsonb_build_array(jsonb_build_object('points', 950, 'premium', '{"gems":50}'::jsonb, 'free',
         case n when 1 then '{"item":"arena:vulkan"}'::jsonb when 2 then '{"item":"arena:skate"}'::jsonb
                when 3 then '{"item":"arena:tiefsee"}'::jsonb when 4 then '{"item":"arena:backrooms"}'::jsonb
                else '{"chest":"gold"}'::jsonb end))
    from (select greatest(now(), last_end) as st) x;
  return n;
end $$;
revoke execute on function game.new_season(boolean) from public;

-- Wie 20261112130000_retention.sql, dazu: Ranked-Spiele ohne Saison verfallen, Saisonende wartet auf laufende Ranked-Spiele
create or replace function game.maintenance() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a integer; b integer := 0; c integer; d integer; e integer; f integer; g integer; h integer; ev integer; se integer; m record; rep jsonb; side integer;
begin
  -- Warteschlange: wer seit 30 s nicht mehr fragt, ist weg
  delete from game.match_queue where seen_at < now() - interval '30 seconds' and match_id is null;
  get diagnostics a = row_count;
  delete from game.match_queue where enqueued_at < now() - interval '15 minutes';
  -- Ranked-Paarung in einer Lücke ohne Saison: keine Wertung möglich, game.settle bräche hier jeden Lauf ab
  update game.matches set status = 'void', settled_at = now()
   where status in ('open', 'disputed', 'review') and mode = 'ranked' and season_id is null;
  -- Nur eine Seite hat gemeldet (die andere ist weg, Absturz oder Aufgeben): deren Meldung gilt.
  -- Hat sie "Gegner weg" gemeldet, gewinnt sie. So bringt Abhauen vor der Niederlage nichts.
  -- Nur nach dem Anpfiff beider Seiten (sonst ließe sich melden, ohne je zu verbinden, und nach 3 min gewinnen)
  for m in select id, report1, report2 from game.matches
            where status = 'open' and (report1 is null) <> (report2 is null)
              and p1_started_at is not null and p2_started_at is not null
              and coalesce(report1->>'at', report2->>'at')::timestamptz < now() - make_interval(secs => game.cfg_int('forfeit_after_secs'))
              and game.desync_of(coalesce(report1, report2)) is null
            order by created_at limit 200 for update skip locked loop
    side := case when m.report1 is not null then 1 else 2 end; rep := coalesce(m.report1, m.report2);
    perform game.settle(m.id, rep->'score', case when (rep->>'forfeit')::boolean then side end);
    b := b + 1;
  end loop;
  -- einseitig „nicht synchron“ gemeldet (die andere Seite meldet nichts): verfällt (keine Wertung, keine Aufgabe)
  update game.matches set status = 'void', settled_at = now()
   where status = 'open' and (report1 is null) <> (report2 is null) and game.desync_of(coalesce(report1, report2)) is not null
     and coalesce(report1->>'at', report2->>'at')::timestamptz < now() - make_interval(secs => game.cfg_int('forfeit_after_secs'));
  -- einseitig gemeldet, aber nie von beiden angepfiffen: verfällt (keine Wertung)
  update game.matches set status = 'void', settled_at = now()
   where status = 'open' and (report1 is null) <> (report2 is null) and (p1_started_at is null or p2_started_at is null)
     and coalesce(report1->>'at', report2->>'at')::timestamptz < now() - make_interval(secs => game.cfg_int('forfeit_after_secs'));
  -- Strittige oder einseitige Spiele, die der Prüfdienst nach 24 h nicht entschieden hat: verfallen (keine Wertung)
  update game.matches set status = 'void', settled_at = now()
   where status in ('disputed', 'review') and created_at < now() - interval '24 hours';
  -- Spiele ganz ohne Meldung nach 30 Minuten: verfallen
  update game.matches set status = 'void', settled_at = now()
   where status = 'open' and created_at < now() - interval '30 minutes' and report1 is null and report2 is null;
  get diagnostics c = row_count;
  -- Doppelt-Schutz-Einträge nach 2 Tagen löschen, Zeitfenster nach 1 Tag
  delete from game.requests where ctid in (select ctid from game.requests where created_at < now() - interval '2 days' limit 5000);
  get diagnostics d = row_count;
  delete from game.rate_limits where window_start < now() - interval '1 day';
  -- Tages-Bestenlisten älter als 30 Tage (in Häppchen, damit nichts lange sperrt)
  delete from game.scores where ctid in (select ctid from game.scores where period <> 'all' and period < (game.today() - 30)::text limit 5000);
  delete from game.score_counts where period <> 'all' and period < (game.today() - 30)::text;
  -- Spiele älter als 12 Monate (abgerechnet oder verfallen), 5000 pro Lauf. Ranked erst nach dem Saisonende-Lauf unten
  -- (rewarded_at): der zählt die verschiedenen Gegner aus den Spielen. Wertung, Statistik, Käufe stehen woanders.
  delete from game.matches where ctid in (
    select x.ctid from game.matches x
     where x.created_at < now() - interval '12 months' and x.status in ('settled', 'void')
       and (x.season_id is null or exists (select 1 from game.seasons sn where sn.id = x.season_id and sn.rewarded_at is not null))
     limit 5000);
  get diagnostics h = row_count;
  -- Nutzungsereignisse älter als 30 Tage: in Tagessummen (ohne Spieler) übernehmen und löschen, 20000 pro Lauf.
  -- Löschen und Zählen in einer Anweisung: nichts wird doppelt oder gar nicht gezählt. Admins und Staff zählen nicht.
  with gone as (
    delete from game.events where id in (select id from game.events where created_at < now() - interval '30 days' order by id limit 20000)
    returning player_id, kind, data, created_at),
  sums as (
    select game.berlin_day(created_at) as day, kind,
           coalesce(case kind when 'first_visit' then coalesce(data->>'src', data->>'ref')
                              when 'match_end' then (data->>'mode') || ':' || (data->>'done')
                              when 'search_end' then (data->>'mode') || ':' || (data->>'outcome')
                              when 'net_result' then (data->>'mode') || ':' || (data->>'path')
                              when 'lobby' then data->>'action'
                              when 'abort' then (data->>'mode') || ':' || (data->>'reason')
                              else data->>'mode' end, '') as key,
           count(*)::integer as n
      from gone where not game.stat_hidden(player_id) group by 1, 2, 3),
  ins as (
    insert into game.event_days as x (day, kind, key, n) select day, kind, key, n from sums
    on conflict (day, kind, key) do update set n = x.n + excluded.n)
  select count(*) into ev from gone;
  delete from game.staff_tokens where until < now();
  -- Protokoll von pg_cron (ein Eintrag je Lauf, pg_cron räumt es selbst nie auf): 7 Tage reichen zur Fehlersuche.
  -- Die lokale Test-Datenbank hat kein pg_cron.
  if to_regclass('cron.job_run_details') is not null then
    execute 'delete from cron.job_run_details where end_time < now() - interval ''7 days''';
  end if;
  -- Gäste ohne Konto, ohne Kauf, 90 Tage nicht da: löschen (hält die Datenbank klein).
  -- Höchstens 500 pro Lauf: alle 10 Minuten = 72.000 am Tag, ohne lange Sperren.
  delete from auth.users u where u.id in (
    select pl.id from game.players pl join auth.users au on au.id = pl.id
     where au.is_anonymous and pl.last_seen_at < now() - interval '90 days'
       and not exists (select 1 from game.purchases pu where pu.player_id = pl.id)
     limit 500);
  get diagnostics e = row_count;
  -- Saisonende: Ranked-Kiste nach erreichter Liga (wer mindestens 5 Spiele gegen mindestens 5 verschiedene Gegner hatte:
  -- hochgespielte Zweitkonten bringen so wenig), einmal pro Saison. Erst wenn kein Spiel der Saison mehr läuft
  -- (zählt noch für ihre Wertung; verfällt oben spätestens nach 30 Minuten), und frühestens eine Minute nach dem Ende:
  -- eine Paarung genau zum Saisonende ist dann sicher gespeichert und wird hier gesehen
  f := 0;
  for se in select s.id from game.seasons s where s.ends_at < now() - interval '1 minute' and s.rewarded_at is null
              and not exists (select 1 from game.matches x where x.season_id = s.id and x.status = 'open') order by s.id loop
    insert into game.chests (player_id, tier, source, ref)
    select r.player_id, case when r.mmr >= 1700 then 'legend' when r.mmr >= 1250 then 'gold' when r.mmr >= 1100 then 'silver' else 'bronze' end, 'season', se::text
      from game.ratings r where r.season_id = se and r.games >= 5 and game.season_opponents(r.player_id, se) >= 5
    on conflict (player_id, source, ref) do nothing;
    get diagnostics g = row_count; f := f + g;
    -- dazu der Rahmen der erreichten Liga (Grenzen wie LEAGUES in js/app/matchmaking.js)
    perform game.give_item(r.player_id, 'frame:league-' || case when r.mmr >= 2000 then 'legend' when r.mmr >= 1700 then 'diamond' when r.mmr >= 1450 then 'platinum'
                                                              when r.mmr >= 1250 then 'gold' when r.mmr >= 1100 then 'silver' else 'bronze' end, 'season')
      from game.ratings r where r.season_id = se and r.games >= 5 and game.season_opponents(r.player_id, se) >= 5;
    update game.seasons set rewarded_at = now() where id = se;
  end loop;
  return jsonb_build_object('queue', a, 'oneSided', b, 'void', c, 'requests', d, 'guests', e, 'seasonChests', f, 'oldMatches', h, 'oldEvents', ev);
end $$;

-- Eigener Auftrag neben kopfball-maintenance: ein Fehler im einen hält den anderen nicht auf und steht in
-- cron.job_run_details. Gleicher Name ersetzt den bisherigen Auftrag.
do $$ begin
  if to_regclass('cron.job') is not null then
    perform cron.schedule('kopfball-season', '*/10 * * * *', 'select game.new_season(true)');
  end if;
end $$;
