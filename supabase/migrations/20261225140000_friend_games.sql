-- =====================================================================================
-- Spiele mit Freunden zählen (Münzen, Erfahrung, Kopf, Aufgaben, Erfolge, Statistik, Pass).
--  - Beide melden ihr Spiel selbst über api.report_cpu_match (mode "friend"). Der Server hat das Spiel nicht vermittelt und
--    kann es nicht prüfen, darum gelten dieselben Grenzen wie gegen den Computer, aus demselben Topf: Zeitkonto,
--    Plausibilität, 20 Meldungen je Minute, Tagesdeckel für Münzen, belohnte Spiele je Tag.
--  - Belohnung wie ein Online-Spiel: online_coins und 40 XP. Nie Wertung, nie Bestenliste (die schreibt nur "endless").
--  - Buchung "match_friend": so kennt sie der Admin-Bereich schon.
--  - Tagesaufgaben: Spiel und Server losten bisher verschieden, bezahlt wurden andere Aufgaben als angezeigt. Der Server
--    lost jetzt wie dailyTaskList in js/core/economy.js; das hilft auch alten Seiten. Schon ausgeloste Tage bleiben.
--  - api.me: Tagesaufgaben gleich dabei, friendGames sagt der Seite, dass Freunde-Spiele gebucht werden.
-- Alte Seiten melden "friend" nie, für sie ändert sich sonst nichts.
-- =====================================================================================

-- Math.imul aus JavaScript, vorzeichenlos
create or replace function game.imul(a bigint, b bigint) returns bigint
language sql immutable security definer set search_path = '' as $$ select mod(a::numeric * b::numeric, 4294967296)::bigint $$;

-- Aufgaben eines Tages. Zufall wie seeded(), Reihenfolge wie TASKS (beides js/core/economy.js, tests/sim/profile.test.mjs vergleicht)
create or replace function game.daily_tasks(d date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare h bigint := 2166136261; c text; i integer; n integer; def game.task_defs; out jsonb := '[]';
  pool text[] := array['wins', 'goals', 'headGoals', 'supers', 'pus', 'stomps', 'online', 'hard', 'cupRound'];
begin
  foreach c in array string_to_array(to_char(d, 'YYYY-MM-DD'), null) loop h := game.imul(h # ascii(c), 16777619); end loop;
  for k in 1..3 loop
    h := game.imul(h # (h >> 15), 2246822507); h := game.imul(h # (h >> 13), 3266489909); h := h # (h >> 16);
    i := ((h * array_length(pool, 1)) >> 32) + 1;
    select * into def from game.task_defs where id = pool[i];
    pool := pool[1:i - 1] || pool[i + 1:];
    h := game.imul(h # (h >> 15), 2246822507); h := game.imul(h # (h >> 13), 3266489909); h := h # (h >> 16);
    continue when def.id is null;
    n := def.goals[((h * array_length(def.goals, 1)) >> 32) + 1];
    out := out || jsonb_build_object('id', def.id, 'n', n, 'prog', 0, 'done', false, 'reward', def.reward);
  end loop;
  return out;
end $$;

create or replace function game.ensure_tasks(p uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare t jsonb;
begin
  select tasks into t from game.progress where player_id = p and tasks_day = game.today();
  if t is not null then return t; end if;
  t := game.daily_tasks(game.today());
  -- Hat eine gleichzeitige Anfrage den Tag schon ausgelost, gilt deren Stand samt Fortschritt
  update game.progress set tasks = t, tasks_day = game.today() where player_id = p and tasks_day is distinct from game.today();
  return coalesce((select tasks from game.progress where player_id = p and tasks_day = game.today()), t);
end $$;

-- Wie 20261105120300_api_economy.sql, dazu Tagesaufgaben und friendGames
create or replace function api.me() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me();
begin
  -- Fehlt der Spieler (z. B. Auth-Konto vor dieser Migration angelegt), jetzt anlegen
  perform game.setup_player(p);
  update game.players set last_seen_at = now() where id = p and last_seen_at < now() - interval '10 minutes';
  perform game.ensure_weekly(p);   -- Aufgaben gleich sichtbar (schreibt nur einmal pro Woche bzw. Tag)
  perform game.ensure_tasks(p);
  return game.state(p) || '{"friendGames": true}';
end $$;

-- Wie 20261222130000_cpu_runs.sql, dazu mode "friend"
create or replace function api.report_cpu_match(r jsonb, request_key text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  p uuid := game.me(); prev jsonb; mode text := r->>'mode'; won boolean := coalesce((r->>'won')::boolean, false);
  goals integer := coalesce((r->>'goals')::integer, 0); conceded integer := coalesce((r->>'conceded')::integer, 0);
  dur integer := coalesce((r->>'duration')::integer, 0); diff integer := coalesce((r->>'diff')::integer, 1);
  head text := r->>'head'; base integer; coins integer; capped integer; cap integer; used integer; pr game.progress;
  gained_xp integer; ups jsonb; tasks_done jsonb; achs jsonb; facts text[]; s jsonb := coalesce(r->'stats', '{}');
  res jsonb; hx integer; farmed boolean := false; bonus integer := 0; today date := game.today();
  hg integer; sup integer; pus integer; stomps integer; credit numeric; matches integer; challenge boolean := false;
  streak integer; best integer; reached integer := 0; chal_day date; won_rounds integer; cup_start timestamptz; cup_bonus integer := 0;
  cs game.career_stages; car jsonb; paid text[]; stars integer; open boolean; lg game.career_leagues; cres jsonb := null; mast jsonb;
begin
  prev := game.idem_begin(p, request_key); if prev is not null then return prev; end if;
  perform game.limit_rate(p, 'cpu_match', 20, interval '1 minute');   -- Offline Gespieltes kommt gebündelt
  -- Plausibel?
  if mode is null or mode not in ('cpu', 'career', 'endless', 'daily', 'local', 'train', 'friend') then perform game.fail('bad_mode'); end if;
  if dur < 15 or dur > 900 then perform game.fail('implausible', 'duration'); end if;
  if goals < 0 or goals > 30 or conceded < 0 or conceded > 30 then perform game.fail('implausible', 'score'); end if;
  if diff < 0 or diff > 3 then perform game.fail('implausible', 'diff'); end if;
  if goals > dur / 3 + 1 then perform game.fail('implausible', 'goal_rate'); end if;
  if won and goals <= conceded then perform game.fail('implausible', 'won'); end if;
  if head is null or not exists (select 1 from game.heads where player_id = p and head_id = head) then perform game.fail('head_not_owned'); end if;
  if exists (select 1 from jsonb_each_text(s) x where x.value !~ '^\d{1,3}$') then perform game.fail('implausible', 'stats'); end if;
  hg := coalesce((s->>'headGoals')::integer, 0); sup := coalesce((s->>'supers')::integer, 0);
  pus := coalesce((s->>'pus')::integer, 0); stomps := coalesce((s->>'stomps')::integer, 0);
  if hg > goals or pus > dur / 3 + 2 or stomps > dur / 2 + 2 or sup > dur / 8 + 3 then perform game.fail('implausible', 'stats'); end if;

  select * into pr from game.progress where player_id = p for update;
  -- Zeitkonto (Sekunden): wächst mit der echten Zeit bis zum Vorrat, jedes Spiel kostet seine Dauer
  credit := least(game.cfg_int('cpu_time_bank'), coalesce(pr.cpu_credit, game.cfg_int('cpu_time_bank')) + extract(epoch from now() - coalesce(pr.last_cpu_at, now())));
  if credit < dur * 0.8 then perform game.fail('implausible', 'too_fast'); end if;

  -- Münzen wie im Client, Faktor je Schwierigkeit
  base := case mode
    when 'local' then 12
    when 'train' then 0
    when 'endless' then case when won then 21 else 6 end
    else case when won then 24 else 7 end end;
  if mode in ('cpu', 'career', 'endless') then base := round(base * (game.cfg(('diff_mult'))->>diff)::numeric); end if;
  coins := case when mode = 'train' then 0
                when mode = 'friend' then (game.cfg('online_coins')->>case when won then 'win' else 'loss' end)::integer
                else base + goals * 5 + case when won and conceded = 0 then 12 else 0 end end;

  -- Tagesdeckel: bis zum Deckel voll, danach nur noch ein Anteil; ab der harten Grenze oder zu vielen Spielen nichts mehr
  used := case when pr.cap_day = today then pr.cap_cpu_coins else 0 end;
  matches := case when pr.cap_day = today then pr.cap_matches else 0 end;
  cap := game.cfg_int('cpu_daily_cap');
  capped := least(coins, greatest(0, cap - used));
  capped := capped + round((coins - capped) * game.cfg_num('cpu_after_cap'));
  farmed := used >= game.cfg_int('cpu_hard_cap') or matches >= game.cfg_int('cpu_daily_matches') or mode = 'train';
  if farmed then capped := 0; end if;

  -- Tages-Challenge: einmal am Tag die volle Belohnung, nicht gedeckelt
  -- Es zählt der Tag, an dem das Spiel begann (r.day): sonst kostet ein Sieg kurz nach Mitternacht die neue Challenge.
  -- Älter als gestern gilt als gestern, ohne Angabe (alte Clients) oder in der Zukunft als heute
  chal_day := case when r->>'day' ~ '^\d{4}-\d\d-\d\d$' and r->>'day' < today::text then today - 1 else today end;
  if mode = 'daily' and won and (pr.challenge_day is null or pr.challenge_day < chal_day) then
    challenge := true; bonus := 150;
    perform game.book(p, 'gems', 5, 'challenge', chal_day::text);
    perform game.grant_chest(p, 'bronze', 'challenge', chal_day::text);
  end if;

  -- Endlos: Serie zählt der Server mit, jeder Sieg kommt gleich in die Bestenliste. Mehr als der Lauf hergibt, zählt nie:
  -- r.run = Siege in diesem Lauf vor diesem Spiel (0 = neuer Lauf). Alte Clients schicken das nicht; dort begrenzt die
  -- Stärke des Gegners die Serie (Normal nur in den Spielen 1 und 2, Schwer bis Spiel 5, wie endlessOpp in js/app/modes.js)
  streak := coalesce(pr.endless_streak, 0); best := coalesce(pr.endless_best, 0);
  if mode = 'endless' then
    streak := least(streak, case diff when 0 then 0 when 1 then 1 when 2 then 4 end,
                    case when r->>'run' ~ '^\d{1,4}$' then (r->>'run')::integer end);
    if won then streak := streak + 1; end if;
    reached := streak; best := greatest(best, streak);
    if not won then streak := 0; end if;
  end if;

  -- Cup: einmal am Tag 300 Münzen, wenn der Server alle drei Siege eines Cups gesehen hat (Runde 1 bis 3 = Stärke 1 bis 3,
  -- wie startCup in js/app/modes.js). Eine Cup-Runde dauert 60 s, der Cup also mindestens 180 s. Davon müssen am Server
  -- 110 s vergangen sein, sonst sind die Meldungen erfunden (oder ganz offline gespielt; der Bonus bleibt dann offen).
  -- Kommt eine Runde verspätet zusammen mit der nächsten an, reicht es noch. Runde 1 zählt höchstens ihre eigene Dauer und
  -- nur die Zeit seit der Meldung davor.
  won_rounds := coalesce(pr.cup_wins, 0); cup_start := pr.cup_from;
  if mode = 'cpu' and coalesce((r->>'cup')::boolean, false) then
    if diff = 1 then won_rounds := 0; cup_start := greatest(pr.last_cpu_at, now() - make_interval(secs => least(dur, 60))); end if;
    won_rounds := case when won and dur >= 55 and diff = won_rounds + 1 then won_rounds + 1 else 0 end;
    if won_rounds = 3 then
      won_rounds := 0;
      if not farmed and pr.cup_day is distinct from today and now() - cup_start >= interval '110 seconds' then cup_bonus := 300; end if;
    end if;
  end if;

  -- Karriere: Sterne nur für freigeschaltete Spiele mit der richtigen Schwierigkeit; Liga komplett = Bonus, einmal
  car := pr.career; paid := pr.career_paid;
  if mode = 'career' then
    select * into cs from game.career_stages where id = r->>'stage';
    if cs.id is null or cs.diff <> diff then perform game.fail('implausible', 'stage'); end if;
    open := case when cs.idx > 0 then coalesce((car->>(cs.league || '.' || (cs.idx - 1)))::integer, 0) > 0
                 else not exists (select 1 from game.career_leagues l join game.career_stages x on x.league = l.id
                                   where l.ord = (select ord from game.career_leagues where id = cs.league) - 1
                                     and coalesce((car->>x.id)::integer, 0) = 0) end;
    stars := case when not won then 0 when conceded = 0 then 3 when goals - conceded >= 2 then 2 else 1 end;
    if open and stars > coalesce((car->>cs.id)::integer, 0) then car := car || jsonb_build_object(cs.id, stars); end if;
    cres := jsonb_build_object('stage', cs.id, 'open', open, 'stars', stars, 'best', coalesce((car->>cs.id)::integer, 0));
    if open and not (cs.league = any(paid))
       and not exists (select 1 from game.career_stages x where x.league = cs.league and coalesce((car->>x.id)::integer, 0) = 0) then
      select * into lg from game.career_leagues where id = cs.league;
      paid := array_append(paid, cs.league);
      if lg.coins > 0 then perform game.book(p, 'coins', lg.coins, 'career_league', cs.league); end if;
      if lg.gems > 0 then perform game.book(p, 'gems', lg.gems, 'career_league', cs.league); end if;
      if lg.chest is not null then perform game.grant_chest(p, lg.chest, 'career', cs.league); end if;
      cres := cres || jsonb_build_object('bonus', jsonb_build_object('league', cs.league, 'coins', lg.coins, 'gems', lg.gems, 'chest', lg.chest));
    end if;
  end if;

  -- Ein Schreibvorgang für den Fortschritt
  update game.progress set cap_day = today, cap_cpu_coins = used + capped, cap_matches = matches + 1,
         cpu_credit = credit - dur, last_cpu_at = now(),
         challenge_day = case when challenge then chal_day else challenge_day end, cup_wins = won_rounds,
         cup_from = cup_start, cup_day = case when cup_bonus > 0 then today else cup_day end,
         endless_streak = streak, endless_best = best, career = car, career_paid = paid,
         -- Statistik (Erfolge mit Zielwert) zählt nur belohnte Spiele: sonst ließen sich alle Erfolgs-Stufen an einem Tag erschleichen
         stats = case when farmed then stats else jsonb_build_object(
           'games', coalesce((stats->>'games')::integer, 0) + 1,
           'wins', coalesce((stats->>'wins')::integer, 0) + case when won then 1 else 0 end,
           'goals', coalesce((stats->>'goals')::integer, 0) + goals,
           'headGoals', coalesce((stats->>'headGoals')::integer, 0) + hg,
           'pus', coalesce((stats->>'pus')::integer, 0) + pus,
           'stomps', coalesce((stats->>'stomps')::integer, 0) + stomps,
           'supers', coalesce((stats->>'supers')::integer, 0) + sup,
           'endlessWins', coalesce((stats->>'endlessWins')::integer, 0) + case when won and mode = 'endless' then 1 else 0 end) end
   where player_id = p;
  if reached > 0 then perform game.put_score(p, 'endless', reached); end if;

  if capped + bonus > 0 then perform game.book(p, 'coins', capped + bonus, 'match_' || mode, request_key); end if;
  if cup_bonus > 0 then perform game.book(p, 'coins', cup_bonus, 'cup_win', request_key); end if;
  -- XP: doppelt die Spiel-Münzen (weniger Münzen pro Spiel, Level gleich schnell), Challenge-Bonus wie bisher
  -- Freunde: 40 wie jedes Online-Spiel (game.settle); nach dem Tagesdeckel sinkt der Teil über dem Sockel mit den Münzen
  gained_xp := case when farmed then 0 when mode = 'friend' then 15 + round(25.0 * capped / greatest(coins, 1)) else round(capped * 2 + bonus * 1.2) + 15 end;
  ups := game.add_xp(p, gained_xp);
  hx := case when farmed then 0 when won then 60 else 30 end;
  update game.heads set xp = xp + hx, games = games + 1 where player_id = p and head_id = head;
  mast := case when farmed then '[]'::jsonb else game.progress_mastery(p, head, won, goals, sup) end;
  if not farmed then perform game.add_pass_points(p, case when won then 10 else 5 end); end if;

  tasks_done := '[]';
  if not farmed then
    tasks_done := game.progress_tasks(p, jsonb_build_object('wins', case when won then 1 else 0 end, 'goals', goals,
                   'headGoals', hg, 'supers', sup, 'pus', pus, 'stomps', stomps, 'online', (mode = 'friend')::integer,
                   'hard', case when won and diff >= 2 and mode in ('cpu', 'career') then 1 else 0 end,
                   'cupRound', case when won and mode = 'cpu' and coalesce((r->>'cup')::boolean, false) then 1 else 0 end));
    perform game.progress_weekly(p, jsonb_build_object('wins', case when won then 1 else 0 end, 'goals', goals, 'supers', sup, 'headGoals', hg,
                   'career', case when mode = 'career' then 1 else 0 end, 'online', (mode = 'friend')::integer, 'clean', case when won and conceded = 0 then 1 else 0 end), head);
  end if;
  -- Erfolge: nur was zum Ergebnis passt
  facts := array(select jsonb_array_elements_text(coalesce(r->'facts', '[]')));
  facts := array(select f from unnest(facts) f where (f in ('supergoal', 'lastsec', 'longshot') and goals >= 1) or (f = 'comeback' and won and conceded >= 2)
                                                 or (f = 'cup' and won and mode = 'cpu' and coalesce((r->>'cup')::boolean, false)));   -- Pokal gewonnen (letzte Runde)
  if won then facts := array_append(facts, 'firstwin'); end if;
  if won and conceded = 0 then facts := array_append(facts, 'cleansheet'); end if;
  if goals >= 3 then facts := array_append(facts, 'hattrick'); end if;
  if won and diff = 3 and mode = 'cpu' then facts := array_append(facts, 'legend'); end if;
  if won and mode = 'friend' then facts := array_append(facts, 'online'); end if;
  achs := case when farmed then '[]'::jsonb else game.grant_achievements(p, facts) end;

  res := jsonb_build_object('coins', capped + bonus + cup_bonus, 'coinsBeforeCap', coins + bonus + cup_bonus, 'cupBonus', cup_bonus, 'capReached', farmed, 'xp', gained_xp, 'levelUps', ups, 'headXp', hx,
                            'tasksDone', tasks_done, 'achievements', achs, 'career', cres, 'mastery', mast,
                            'state', game.state_brief(p) || jsonb_build_object('cupClosed', (select game.cup_closed(x) from game.progress x where x.player_id = p)));
  return game.idem_end(p, request_key, res);
end $$;

revoke all on function api.report_cpu_match(jsonb, text) from public, anon;
grant execute on function api.report_cpu_match(jsonb, text) to authenticated;
revoke all on function game.imul(bigint, bigint), game.daily_tasks(date), game.ensure_tasks(uuid) from public, anon, authenticated;
revoke all on function api.me() from public, anon;
grant execute on function api.me() to authenticated;
