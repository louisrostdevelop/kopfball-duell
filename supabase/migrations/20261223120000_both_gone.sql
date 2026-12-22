-- =====================================================================================
-- Gegnersuche: beide melden „Gegner weg“ (nur die Direktverbindung ist abgerissen, den Server erreichen beide).
--  - Das Spiel ist ungültig (void). Bisher galt der Zwischenstand als Endergebnis: wer führte und die Verbindung
--    kappte, gewann vorzeitig.
--  - Damit jetzt nicht der Verlierer kappt: Ranked-Pause bei Häufung (game.ranked_pause). Gezählt wird nur, wer
--    zurücklag: bei Führung oder Gleichstand hat niemand etwas davon. Das schont Spieler mit schlechtem Netz.
--  - „Gegner weg“ gilt ab 10 s nach dem ersten gemeldeten Anpfiff (bisher: dem späteren von beiden). So kann die
--    Gegenseite die Meldung nicht mehr mit einem nachgeschobenen Anpfiff ungültig machen.
-- =====================================================================================

create or replace function game.gone_of(r jsonb) returns boolean
language sql immutable set search_path = '' as $$ select coalesce((r->>'forfeit')::boolean, false) $$;
revoke all on function game.gone_of(jsonb) from public, anon, authenticated;

-- Zählt dieses Spiel für die Ranked-Pause von Seite side (1 = p1, 2 = p2)? Grund oder null:
--  desync   nicht synchron (game.desync_game), für jeden, der angepfiffen oder gemeldet hat
--  gone     beide „Gegner weg“, für jeden, der nach mindestens einer der beiden Meldungen zurücklag
--  dispute  beide haben gemeldet, die Ergebnisse passen nicht zusammen
create or replace function game.match_strike(mt game.matches, side integer) returns text
language sql stable set search_path = '' as $$
  select case
    when mt.status not in ('void', 'disputed', 'review') then null
    when game.desync_game(mt.report1, mt.report2, mt.status) then case when (case side when 1 then coalesce(mt.p1_started_at::text, mt.report1::text) else coalesce(mt.p2_started_at::text, mt.report2::text) end) is not null then 'desync' end
    when mt.report1 is null or mt.report2 is null then null
    when game.gone_of(mt.report1) and game.gone_of(mt.report2) then
      case when (select bool_and((s->>(side - 1))::integer >= (s->>(2 - side))::integer) from unnest(array[mt.report1->'score', mt.report2->'score']) s) then null else 'gone' end
    when mt.status in ('disputed', 'void') then 'dispute' end
$$;
revoke all on function game.match_strike(game.matches, integer) from public, anon, authenticated;

-- Ranked-Pause (dispute_cooldown_hours nach dem letzten Vorfall), jeweils in den letzten 24 h:
--  - dispute_limit strittige Spiele, oder
--  - 5 Ranked-Spiele ohne Wertung (game.match_strike, alle Gründe zusammen) gegen mindestens 3 verschiedene Gegner.
-- Wer es ausgelöst hat, lässt sich meist nicht feststellen. Die verschiedenen Gegner schützen vor einem einzelnen, der
-- einem solche Spiele anhängt; wer es selbst ständig auslöst, trifft immer neue.
create or replace function game.ranked_pause(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  with g as (
    select x.created_at, x.mode, x.p2 as opp, game.match_strike(x, 1) as why from game.matches x where x.p1 = p and x.created_at > now() - interval '24 hours'
    union all
    select x.created_at, x.mode, x.p1, game.match_strike(x, 2) from game.matches x where x.p2 = p and x.created_at > now() - interval '24 hours')
  select coalesce(count(*) filter (where why = 'dispute') >= game.cfg_int('dispute_limit')
                  and max(created_at) filter (where why = 'dispute') > now() - make_interval(hours => game.cfg_int('dispute_cooldown_hours')), false)
      or coalesce(count(*) filter (where why is not null and mode = 'ranked') >= 5
                  and count(distinct opp) filter (where why is not null and mode = 'ranked') >= 3
                  and max(created_at) filter (where why is not null and mode = 'ranked') > now() - make_interval(hours => game.cfg_int('dispute_cooldown_hours')), false)
    from g
$$;
revoke all on function game.ranked_pause(uuid) from public, anon, authenticated;

-- Wie 20261110150000_desync.sql, die Ranked-Pause steht jetzt in game.ranked_pause
create or replace function api.queue_join(queue_mode text, head text, cos jsonb default null, client_version integer default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); lvl integer; anon boolean; s integer := game.current_season();
begin
  perform game.limit_rate(p, 'queue_join', 20, interval '1 minute');
  if queue_mode not in ('ranked', 'casual') then perform game.fail('bad_mode'); end if;
  if client_version is not null and client_version not between 1 and 1000000 then perform game.fail('bad_version'); end if;
  select level into lvl from game.players where id = p;
  select is_anonymous into anon from auth.users where id = p;
  if queue_mode = 'ranked' then
    if coalesce(anon, true) then perform game.fail('account_required'); end if;
    if lvl < game.cfg_int('ranked_min_level') then perform game.fail('level_required', game.cfg_int('ranked_min_level')::text); end if;
    if s is null then perform game.fail('no_season'); end if;
    if game.ranked_pause(p) then perform game.fail('cooldown'); end if;
  elsif lvl < game.cfg_int('casual_min_level') then perform game.fail('level_required', game.cfg_int('casual_min_level')::text);
  end if;
  if not exists (select 1 from game.heads where player_id = p and head_id = head) then perform game.fail('head_not_owned'); end if;
  insert into game.match_queue as q (player_id, mode, mmr, head_id, cos, ver)
  values (p, queue_mode, case when queue_mode = 'ranked' then game.rating_of(p, s) else 0 end, head, game.clean_cos(p, coalesce(cos, '{}')), coalesce(client_version, 0))
  on conflict (player_id) do update set mode = excluded.mode, mmr = excluded.mmr, head_id = excluded.head_id, cos = excluded.cos, ver = excluded.ver,
    enqueued_at = now(), seen_at = now(), match_id = null;
  return jsonb_build_object('queued', true);
end $$;

-- Wie 20261110150000_desync.sql, dazu: beide „Gegner weg“ = ungültig, erster statt späterer Anpfiff
create or replace function api.report_match(match uuid, r jsonb) returns jsonb
-- r: { score: [host, gast], duration: s, forfeit?: true (Gegner ist mitten im Spiel weg) } oder { desync: "self" | "peer" }
-- Gewertet wird, wenn beide dasselbe melden; meldet nur einer, gilt seine Meldung nach forfeit_after_secs (Wartung).
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); mt game.matches; mine jsonb; theirs jsonb; side integer; dur integer := coalesce((r->>'duration')::integer, 0);
  why text := game.desync_of(r); ds boolean := why is not null;
begin
  perform game.limit_rate(p, 'report_match', 10, interval '1 minute');
  if jsonb_typeof(r) = 'object' and r ? 'desync' and not ds and r->'desync' <> 'false'::jsonb then perform game.fail('bad_report', 'desync'); end if;
  if not ds then
    if jsonb_typeof(r->'score') <> 'array' or jsonb_array_length(r->'score') <> 2 then perform game.fail('bad_report'); end if;
    if (r->'score'->>0)::integer not between 0 and 50 or (r->'score'->>1)::integer not between 0 and 50 then perform game.fail('bad_report'); end if;
    if dur not between 10 and 900 then perform game.fail('bad_report', 'duration'); end if;
    -- Tore passen zur Dauer (wie bei Computer-Spielen): 50:0 in 30 Sekunden ist eine Absprache, kein Spiel
    if (r->'score'->>0)::integer + (r->'score'->>1)::integer > dur / 3 + 2 then perform game.fail('implausible', 'goal_rate'); end if;
  end if;
  select * into mt from game.matches where id = match for update;
  if mt.id is null or p not in (mt.p1, mt.p2) then perform game.fail('unknown_match'); end if;
  if mt.status <> 'open' then return jsonb_build_object('status', mt.status, 'result', mt.result); end if;
  -- Ein Spiel kann nicht schneller vorbei sein, als es gedauert hat (Schutz vor Absprachen im Sekundentakt)
  if not ds and now() - mt.created_at < make_interval(secs => greatest(game.cfg_int('online_min_secs'), dur * 0.8)) and not coalesce((r->>'forfeit')::boolean, false) then
    perform game.fail('implausible', 'too_early');
  end if;
  -- „Gegner weg“ zählt nur nach einem gemeldeten Anpfiff, frühestens 10 s danach. Ob die Gegenseite je dabei war, prüft
  -- die Wartung, bevor sie eine einseitige Meldung wertet.
  if not ds and coalesce((r->>'forfeit')::boolean, false)
     and (coalesce(mt.p1_started_at, mt.p2_started_at) is null or now() - least(mt.p1_started_at, mt.p2_started_at) < interval '10 seconds') then
    perform game.fail('implausible', 'forfeit_unstarted');
  end if;
  side := case when mt.p1 = p then 1 else 2 end;
  mine := case when ds then jsonb_build_object('desync', why, 'at', now())
               else jsonb_build_object('score', r->'score', 'duration', dur, 'forfeit', coalesce((r->>'forfeit')::boolean, false), 'at', now()) end;
  if side = 1 then
    if mt.report1 is not null then perform game.fail('already_reported'); end if;
    update game.matches set report1 = mine where id = match; theirs := mt.report2;
  else
    if mt.report2 is not null then perform game.fail('already_reported'); end if;
    update game.matches set report2 = mine where id = match; theirs := mt.report1;
  end if;
  delete from game.match_queue where player_id = p and match_id = match;
  if theirs is null then return jsonb_build_object('status', 'waiting'); end if;
  -- beide „nicht synchron“ oder beide „Gegner weg“ (egal mit welchem Stand): ungültig
  if (ds and game.desync_of(theirs) is not null) or (game.gone_of(mine) and game.gone_of(theirs)) then
    update game.matches set status = 'void', settled_at = now() where id = match;
    return jsonb_build_object('status', 'void');
  end if;
  if not ds and game.desync_of(theirs) is null
     and theirs->'score' = mine->'score' and game.gone_of(theirs) = game.gone_of(mine) then
    return game.settle(match, mine->'score', null);
  end if;
  update game.matches set status = 'disputed' where id = match;
  return jsonb_build_object('status', 'disputed');
end $$;
