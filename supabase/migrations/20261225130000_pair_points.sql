-- =====================================================================================
-- Ranked: Wertung nimmt gegen denselben Gegner ab. Bisher zählten die ersten 5 Spiele eines Paars in 24 h voll, danach
-- gab es nichts mehr (ranked_pair_limit). Jetzt: 1. Spiel 100 %, 2. 50 %, 3. 25 %, danach 0 (ranked_pair_percent), für
-- Gewinn und Verlust gleich, egal wer gewinnt. Gezählt werden die gewerteten Ranked-Spiele des Paars.
-- ranked_pair_limit gilt nur noch für die Belohnung (Münzen, XP, Aufgaben; Casual und Ranked zusammen).
-- Neu im Ergebnis: pairPct (Anteil in Prozent, nur Ranked). Alte Seiten lesen es nicht; mmrDelta ist schon gekürzt, dort
-- stimmen die Punkte, bei 0 zeigen sie wie bisher „zu oft gegen denselben Gegner“.
-- =====================================================================================

insert into game.config (key, value) values ('ranked_pair_percent', '[100, 50, 25]') on conflict (key) do nothing;

-- Wie 20261105120400_api_online.sql, dazu der Anteil je Paar
create or replace function game.settle(match uuid, score jsonb, forced_winner integer default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare mt game.matches; a integer := (score->>0)::integer; b integer := (score->>1)::integer;
  r1 integer; r2 integer; e1 numeric; k integer := game.cfg_int('elo_k'); s1 numeric; d1 integer; oc jsonb := game.cfg('online_coins');
  g1 integer; g2 integer; prov integer := game.cfg_int('ranked_provisional'); up1 integer; up2 integer;
  res jsonb; w integer; pair integer; ranked integer; pct integer; pl uuid; idx integer; won boolean; ok boolean; today date := game.today(); reward jsonb := '{}';
begin
  select * into mt from game.matches where id = match for update;
  if mt.status not in ('open', 'disputed', 'review') then return jsonb_build_object('status', mt.status, 'result', mt.result); end if;
  w := coalesce(forced_winner, case when a > b then 1 when b > a then 2 else 0 end);
  -- zwei Spiele desselben Paars nie gleichzeitig werten (beide sähen sonst denselben Zähler)
  perform pg_advisory_xact_lock(hashtextextended('pair:' || least(mt.p1, mt.p2) || greatest(mt.p1, mt.p2), 0));
  select count(*), count(*) filter (where x.mode = 'ranked') into pair, ranked from game.matches x where x.created_at > now() - interval '24 hours' and x.status = 'settled'
     and ((x.p1 = mt.p1 and x.p2 = mt.p2) or (x.p1 = mt.p2 and x.p2 = mt.p1));
  d1 := 0;
  if mt.mode = 'ranked' then
    pct := coalesce((game.cfg('ranked_pair_percent')->>ranked)::integer, 0);
    r1 := game.rating_of(mt.p1, mt.season_id); r2 := game.rating_of(mt.p2, mt.season_id);
    e1 := 1 / (1 + power(10, (r2 - r1) / 400.0));
    s1 := case w when 1 then 1 when 2 then 0 else 0.5 end;
    d1 := round(k * (s1 - e1) * pct / 100);
    -- Zweitkonten: wer gegen ein neues Konto gewinnt, bekommt nur anteilig Punkte (der Verlierer verliert voll)
    select coalesce((select games from game.ratings where player_id = mt.p1 and season_id = mt.season_id), 0),
           coalesce((select games from game.ratings where player_id = mt.p2 and season_id = mt.season_id), 0) into g1, g2;
    up1 := case when d1 > 0 then round(d1 * least(1, g2::numeric / prov)) else d1 end;    -- Änderung für p1
    up2 := case when d1 < 0 then round(-d1 * least(1, g1::numeric / prov)) else -d1 end;  -- Änderung für p2
    insert into game.ratings as rt (player_id, season_id, mmr, games, wins) values (mt.p1, mt.season_id, r1 + up1, 1, (w = 1)::integer)
      on conflict (player_id, season_id) do update set mmr = rt.mmr + up1, games = rt.games + 1, wins = rt.wins + (w = 1)::integer, updated_at = now();
    insert into game.ratings as rt (player_id, season_id, mmr, games, wins) values (mt.p2, mt.season_id, r2 + up2, 1, (w = 2)::integer)
      on conflict (player_id, season_id) do update set mmr = rt.mmr + up2, games = rt.games + 1, wins = rt.wins + (w = 2)::integer, updated_at = now();
  end if;
  foreach pl in array array[mt.p1, mt.p2] loop
    idx := case when pl = mt.p1 then 1 else 2 end; won := w = idx;
    -- Tageszähler belohnter Online-Spiele (ein Schreibvorgang, mit Sperre)
    update game.progress set online_rewarded = case when online_day = today then online_rewarded + 1 else 1 end, online_day = today
     where player_id = pl returning online_rewarded <= game.cfg_int('online_daily_rewarded') into ok;
    ok := coalesce(ok, false) and pair < game.cfg_int('ranked_pair_limit');
    reward := reward || jsonb_build_object('p' || idx, ok);
    continue when not ok;
    perform game.book(pl, 'coins', case when won then (oc->>'win')::integer else (oc->>'loss')::integer end, 'match_' || mt.mode, match::text);
    perform game.add_xp(pl, 40);
    perform game.add_pass_points(pl, case when won then 15 else 8 end);
    update game.heads set xp = xp + case when won then 80 else 40 end, games = games + 1 where player_id = pl and head_id = mt.heads->('p' || idx)->>'head';
    -- Tore für Meisterschaft und Aufgaben höchstens 10 pro Spiel (abgesprochene Kantersiege bringen nichts extra)
    perform game.progress_mastery(pl, mt.heads->('p' || idx)->>'head', won, least(10, case when idx = 1 then a else b end), 0);
    perform game.progress_tasks(pl, jsonb_build_object('online', 1, 'wins', won::integer, 'goals', least(10, case when idx = 1 then a else b end)));
    perform game.progress_weekly(pl, jsonb_build_object('online', 1, 'wins', won::integer, 'goals', least(10, case when idx = 1 then a else b end),
                   'clean', case when won and (case when idx = 1 then b else a end) = 0 then 1 else 0 end), mt.heads->('p' || idx)->>'head');
    if won then perform game.grant_achievements(pl, '{online,firstwin}'); end if;
  end loop;
  res := jsonb_build_object('score', score, 'winner', w, 'mmrDelta', d1, 'mmr', jsonb_build_object('p1', coalesce(up1, 0), 'p2', coalesce(up2, 0)),
    'rewarded', reward, 'forfeit', forced_winner is not null) || case when pct is null then '{}' else jsonb_build_object('pairPct', pct) end;
  update game.matches set status = 'settled', result = res, settled_at = now() where id = match;
  return jsonb_build_object('status', 'settled', 'result', res);
end $$;
revoke all on function game.settle(uuid, jsonb, integer) from public, anon, authenticated;
