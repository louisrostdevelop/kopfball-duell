-- =====================================================================================
-- Gegnersuche: einer geht genau beim Paaren. Bisher trug api.queue_leave nur aus, wer noch nicht gepaart war: der andere
-- wartete 25 s auf eine Verbindung, und danach fanden sich beide 15 min lang nicht.
--  - api.queue_leave macht ein noch nicht angepfiffenes Spiel ungültig (Regeln wie api.match_abort).
--  - Die andere Seite bleibt mit ihrer Wartezeit in der Schlange, wenn sie von der Paarung noch nichts weiß. Weiß sie
--    davon, sieht ihr Client das ungültige Spiel (api.match_status) und sucht weiter.
--  - api.match_abort nimmt einen Grund: 15 min nicht mehr gepaart werden zwei nur nach schlechter Messung (ping). Kam gar
--    keine Verbindung oder kein gültiger Anpfiff zustande (connect, start), 1 min, sonst liefen dieselben zwei sofort
--    wieder ineinander. Ist einer gegangen (away, gone): keine Sperre.
-- Offene Tabs mit der alten Seite rufen match_abort ohne Grund auf, dort bleibt alles wie bisher.
-- =====================================================================================

-- Spiel vor dem Anpfiff von p ungültig machen. Der Aufrufer hält die Sperre auf mt. false = zu spät (Regeln und Zeiten wie
-- 20261223130000_kickoff.sql)
create or replace function game.void_unstarted(mt game.matches, p uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare one boolean := p = mt.p1; kicked boolean; since timestamptz;
begin
  -- schon entschieden, selbst angepfiffen oder selbst gemeldet
  if mt.status <> 'open' or (case when one then coalesce(mt.p1_started_at::text, mt.report1::text) else coalesce(mt.p2_started_at::text, mt.report2::text) end) is not null then
    return false;
  end if;
  -- Hat die Gegenseite schon angepfiffen: 45 s ab dem Abholen der Paarung (ABORT_MS in js/app/netcode.js, beide zusammen
  -- ändern). Sonst 60 s ab der Paarung.
  kicked := (case when one then mt.p2_started_at else mt.p1_started_at end) is not null;
  since := case when kicked then coalesce(case when one then mt.p1_seen_at else mt.p2_seen_at end, mt.created_at) else mt.created_at end;
  if since < now() - (case when kicked then interval '45 seconds' else interval '60 seconds' end) then return false; end if;
  update game.matches set status = 'void', settled_at = now() where id = mt.id;
  -- Gegenseite weiß noch nichts von der Paarung: sie sucht einfach weiter, mit ihrer Wartezeit
  update game.match_queue set match_id = null
   where match_id = mt.id and player_id <> p and (case when one then mt.p2_seen_at else mt.p1_seen_at end) is null;
  delete from game.match_queue where match_id = mt.id;
  return true;
end $$;
revoke all on function game.void_unstarted(game.matches, uuid) from public, anon, authenticated;

create or replace function api.match_abort(match uuid, why text) returns jsonb
-- why: ping | connect | start | away | gone; null oder unbekannt = wie ping (alte Clients)
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); mt game.matches; pause interval;
begin
  perform game.limit_rate(p, 'match_abort', 20, interval '10 minutes');
  select * into mt from game.matches where id = match for update;
  if mt.id is null or p not in (mt.p1, mt.p2) then perform game.fail('unknown_match'); end if;
  if mt.status = 'void' then return jsonb_build_object('status', 'void'); end if;
  if not game.void_unstarted(mt, p) then perform game.fail('too_late'); end if;
  pause := case when why in ('away', 'gone') then null when why in ('connect', 'start') then interval '1 minute' else interval '15 minutes' end;
  delete from game.mm_avoid where until < now();
  if pause is not null then
    insert into game.mm_avoid (a, b, until) values (least(mt.p1, mt.p2), greatest(mt.p1, mt.p2), now() + pause)
    on conflict (a, b) do update set until = greatest(game.mm_avoid.until, excluded.until);
  end if;
  return jsonb_build_object('status', 'void');
end $$;
revoke all on function api.match_abort(uuid, text) from public, anon;
grant execute on function api.match_abort(uuid, text) to authenticated;

create or replace function api.match_abort(match uuid) returns jsonb
language sql security definer set search_path = '' as $$ select api.match_abort(match, null) $$;

-- Wie 20261105120400_api_online.sql, dazu: schon gepaart, aber noch nicht angepfiffen
create or replace function api.queue_leave() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); m uuid; mt game.matches;
begin
  select match_id into m from game.match_queue where player_id = p;
  if m is null then
    delete from game.match_queue where player_id = p and match_id is null;
    if found then return jsonb_build_object('left', true); end if;
    -- nicht in der Schlange, oder genau jetzt gepaart (das Löschen hat auf die Paarung gewartet und trifft nicht mehr)
    select match_id into m from game.match_queue where player_id = p;
    -- die eigene Zeile ist jetzt gesperrt: nicht auf das Spiel warten (ein Abbruch der Gegenseite sperrt umgekehrt)
    select * into mt from game.matches where id = m for update skip locked;
  else
    -- erst zählen, dann das Spiel sperren: dieselbe Reihenfolge wie api.match_abort (sonst Deadlock bei gleichzeitigen
    -- Aufrufen desselben Kontos). Oben zählt es nicht: dort ist schon die eigene Zeile gesperrt, und jeder Fall braucht
    -- eine neue Paarung (api.queue_join hat eine eigene Grenze)
    perform game.limit_rate(p, 'match_abort', 20, interval '10 minutes');
    select * into mt from game.matches where id = m for update;
  end if;
  if mt.id is not null then perform game.void_unstarted(mt, p); end if;
  return jsonb_build_object('left', true);
end $$;
