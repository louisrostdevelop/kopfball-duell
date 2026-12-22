-- =====================================================================================
-- Gegnersuche: fehlender Anpfiff. Bisher galt „Gegner weg“ nur, wenn beide ihren Anpfiff gemeldet hatten. Ein veränderter
-- Client meldete ihn einfach nie und konnte so nicht verlieren.
--  - Meldet nur eine Seite ein Ergebnis, gilt es auch gegen eine Seite ohne Anpfiff (game.silent_lost): wenn der
--    Meldende angepfiffen hat und die andere Seite die Paarung abgeholt, aber nicht abgebrochen hat.
--  - Wer nie verbunden war, verliert nichts: sein Client bricht ab, sobald die Verbindung nicht zustande kommt (bis zu
--    45 s nach dem Abholen, auch wenn die Gegenseite schon einen Anpfiff oder ein Ergebnis behauptet). Wer die Paarung
--    nie abgeholt hat (App zu, während er suchte), ist von vornherein außen vor.
--  - Abbruch nach dem Anpfiff der Gegenseite geht nur noch in diesen 45 s; danach zählt das Spiel.
--  - Verliert eine schweigende Seite so, zählt das für die Ranked-Pause (game.match_strike: kickoff). Ein rechtzeitiger
--    Abbruch zählt nicht: dass angepfiffen wurde, behauptet dann nur die Gegenseite, und wer wirklich nie verbunden
--    war, darf davon keine Sperre bekommen.
-- Rest, der bleibt: Wer die Paarung abholt und noch vor dem Verbinden ganz verschwindet (Akku leer), kann gegen einen
-- veränderten Client verlieren. Gegen einen ehrlichen nicht, der pfeift dann nie an.
-- =====================================================================================

-- Wann hat die Seite erfahren, dass sie gepaart ist? null = nie (Antwort von api.queue_poll nicht abgeholt)
alter table game.matches add column if not exists p1_seen_at timestamptz;
alter table game.matches add column if not exists p2_seen_at timestamptz;

-- Genau eine Seite hat gemeldet: Darf das Ergebnis gegen die schweigende gelten?
create or replace function game.silent_lost(mt game.matches) returns boolean
language sql immutable set search_path = '' as $$
  select case when mt.report1 is null and mt.report2 is not null then mt.p1_started_at is not null or (mt.p2_started_at is not null and mt.p1_seen_at is not null)
              when mt.report2 is null and mt.report1 is not null then mt.p2_started_at is not null or (mt.p1_started_at is not null and mt.p2_seen_at is not null)
              else false end
$$;
revoke all on function game.silent_lost(game.matches) from public, anon, authenticated;

-- Wie 20261223120000_both_gone.sql, dazu:
--  kickoff  einseitig gewertet (game.silent_lost): Paarung abgeholt, die Gegenseite hat angepfiffen und gemeldet,
--           von hier kam weder Anpfiff noch Ergebnis noch ein Abbruch
create or replace function game.match_strike(mt game.matches, side integer) returns text
language sql stable set search_path = '' as $$
  select case
    when mt.status = 'settled' and case side when 1 then mt.p1_started_at is null and mt.report1 is null and mt.p1_seen_at is not null and mt.p2_started_at is not null
                   else mt.p2_started_at is null and mt.report2 is null and mt.p2_seen_at is not null and mt.p1_started_at is not null end then 'kickoff'
    when mt.status not in ('void', 'disputed', 'review') then null
    when game.desync_game(mt.report1, mt.report2, mt.status) then case when (case side when 1 then coalesce(mt.p1_started_at::text, mt.report1::text) else coalesce(mt.p2_started_at::text, mt.report2::text) end) is not null then 'desync' end
    when mt.report1 is null or mt.report2 is null then null
    when game.gone_of(mt.report1) and game.gone_of(mt.report2) then
      case when (select bool_and((s->>(side - 1))::integer >= (s->>(2 - side))::integer) from unnest(array[mt.report1->'score', mt.report2->'score']) s) then null else 'gone' end
    when mt.status in ('disputed', 'void') then 'dispute' end
$$;

-- Wie 20261110140000_abort.sql, dazu das Zeitfenster nach dem Anpfiff der Gegenseite. Grenze 20 statt 6 in 10 min: der
-- Abbruch ist jetzt der Schutz vor einer Niederlage und darf ehrlichen Spielern mit Pech nicht ausgehen.
create or replace function api.match_abort(match uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); mt game.matches; one boolean; kicked boolean; since timestamptz;
begin
  perform game.limit_rate(p, 'match_abort', 20, interval '10 minutes');
  select * into mt from game.matches where id = match for update;
  if mt.id is null or p not in (mt.p1, mt.p2) then perform game.fail('unknown_match'); end if;
  if mt.status = 'void' then return jsonb_build_object('status', 'void'); end if;
  one := p = mt.p1;
  -- schon entschieden, selbst angepfiffen oder selbst gemeldet: zu spät
  if mt.status <> 'open' or (case when one then coalesce(mt.p1_started_at::text, mt.report1::text) else coalesce(mt.p2_started_at::text, mt.report2::text) end) is not null then
    perform game.fail('too_late');
  end if;
  -- Hat die Gegenseite schon angepfiffen: 45 s ab dem Abholen der Paarung (js/app/matchmaking.js bricht spätestens nach
  -- 25 s Verbinden + 12 s Prüfen ab und wiederholt es höchstens bis zu dieser Frist: ABORT_MS in js/app/netcode.js, beide
  -- zusammen ändern). Sonst wie bisher 60 s ab der Paarung.
  kicked := (case when one then mt.p2_started_at else mt.p1_started_at end) is not null;
  since := case when kicked then coalesce(case when one then mt.p1_seen_at else mt.p2_seen_at end, mt.created_at) else mt.created_at end;
  if since < now() - (case when kicked then interval '45 seconds' else interval '60 seconds' end) then perform game.fail('too_late'); end if;
  update game.matches set status = 'void', settled_at = now() where id = match;
  delete from game.match_queue where match_id = match;
  delete from game.mm_avoid where until < now();
  insert into game.mm_avoid (a, b, until) values (least(mt.p1, mt.p2), greatest(mt.p1, mt.p2), now() + interval '15 minutes')
  on conflict (a, b) do update set until = excluded.until;
  return jsonb_build_object('status', 'void');
end $$;

-- Wie 20261110120000_night.sql, dazu: Abholen der Paarung festhalten (p1_seen_at/p2_seen_at)
create or replace function api.queue_poll() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); me game.match_queue; other game.match_queue; up game.match_queue; down game.match_queue; waited numeric; win integer; m uuid; s integer;
  h1 game.heads; h2 game.heads;
begin
  select * into me from game.match_queue where player_id = p for update;
  if me.player_id is null then perform game.fail('not_queued'); end if;
  if me.match_id is not null then
    -- skip locked: bricht die Gegenseite gerade ab, hält sie das Spiel und wartet auf diese Zeile der Warteschlange
    update game.matches mt set p1_seen_at = case when mt.p1 = p then now() else mt.p1_seen_at end, p2_seen_at = case when mt.p2 = p then now() else mt.p2_seen_at end
     where mt.id = (select x.id from game.matches x where x.id = me.match_id and (case when x.p1 = p then x.p1_seen_at else x.p2_seen_at end) is null for update skip locked);
    return game.match_info(me.match_id, p);
  end if;
  -- Bremse ohne eigene Schreibzugriffe: höchstens alle 0,5 s suchen (seen_at wird ohnehin aktualisiert)
  if me.seen_at > now() - interval '500 milliseconds' and me.seen_at > me.enqueued_at then
    return jsonb_build_object('matched', false, 'waited', round(extract(epoch from now() - me.enqueued_at)));
  end if;
  update game.match_queue set seen_at = now() where player_id = p;
  waited := extract(epoch from now() - me.enqueued_at);
  win := case when me.mode = 'ranked' then least(600, 100 + (waited * 25)::integer) else 1000000 end;
  if me.mode = 'casual' then
    -- Casual: wer am längsten wartet (Index auf Wartezeit)
    select * into other from game.match_queue q
     where q.mode = 'casual' and q.match_id is null and q.player_id <> p and q.ver = me.ver and q.seen_at > now() - interval '10 seconds'
       and not game.avoids(p, q.player_id)
     order by q.enqueued_at limit 1 for update skip locked;
  else
    -- Ranked: nächster Gegner darüber und darunter über den Wertungs-Index, der nähere gewinnt
    select * into up from game.match_queue q
     where q.mode = 'ranked' and q.match_id is null and q.player_id <> p and q.ver = me.ver and q.mmr >= me.mmr and q.mmr <= me.mmr + win
       and q.seen_at > now() - interval '10 seconds' and not game.avoids(p, q.player_id)
     order by q.mmr limit 1 for update skip locked;
    select * into down from game.match_queue q
     where q.mode = 'ranked' and q.match_id is null and q.player_id <> p and q.ver = me.ver and q.mmr < me.mmr and q.mmr >= me.mmr - win
       and q.seen_at > now() - interval '10 seconds' and not game.avoids(p, q.player_id)
     order by q.mmr desc limit 1 for update skip locked;
    other := case when up.player_id is null then down when down.player_id is null then up
                  when up.mmr - me.mmr <= me.mmr - down.mmr then up else down end;
  end if;
  if other.player_id is null then return jsonb_build_object('matched', false, 'waited', round(waited)); end if;
  s := case when me.mode = 'ranked' then game.current_season() end;
  select * into h1 from game.heads where player_id = other.player_id and head_id = other.head_id;
  select * into h2 from game.heads where player_id = p and head_id = me.head_id;
  -- Wer länger wartet, hostet (hat meist die stabilere Verbindung schon offen)
  insert into game.matches (mode, season_id, p1, p2, p2_seen_at, heads)
  values (me.mode, s, other.player_id, p, now(),
          jsonb_build_object('p1', jsonb_build_object('head', h1.head_id, 'level', h1.level, 'cos', other.cos),
                             'p2', jsonb_build_object('head', h2.head_id, 'level', h2.level, 'cos', me.cos)))
  returning id into m;
  update game.match_queue set match_id = m where player_id in (p, other.player_id);
  -- Der Wartende erfährt es sofort über seinen Kanal (sonst bei seiner nächsten Abfrage)
  perform game.notify('user:' || other.player_id, 'matched', jsonb_build_object('match', m));
  return game.match_info(m, p);
end $$;

-- Wie 20261222120000_auto_season.sql, dazu: einseitige Meldung gilt auch gegen eine Seite ohne Anpfiff (game.silent_lost)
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
  -- Nur, wenn die schweigende Seite dabei war oder hätte abbrechen können (game.silent_lost; sonst ließe sich melden,
  -- ohne je zu verbinden, und nach 3 min gewinnen)
  for m in select mt.id, mt.report1, mt.report2 from game.matches mt
            where status = 'open' and (report1 is null) <> (report2 is null) and game.silent_lost(mt)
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
  -- einseitig gemeldet, aber die andere Seite war nie dabei: verfällt (keine Wertung)
  update game.matches mt set status = 'void', settled_at = now()
   where status = 'open' and (report1 is null) <> (report2 is null) and not game.silent_lost(mt)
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
