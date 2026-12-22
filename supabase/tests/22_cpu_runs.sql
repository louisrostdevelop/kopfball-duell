-- Läufe gegen den Computer (20261222130000_cpu_runs.sql): Endlos-Serie, Cup-Bonus, Tag der Tages-Challenge
begin;
create function pg_temp.login(u uuid) returns void language plpgsql as $$
begin perform set_config('request.jwt.claim.sub', u::text, true); execute 'set local role authenticated'; end $$;
create function pg_temp.logout() returns void language plpgsql as $$
begin execute 'reset role'; perform set_config('request.jwt.claim.sub', '', true); end $$;
create function pg_temp.expect_error(stmt text, want text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'ASSERT: kein Fehler bei: %', stmt;
exception when others then
  if sqlerrm like 'ASSERT:%' then raise; end if;
  if sqlstate <> want and sqlerrm <> want then raise exception 'ASSERT: falscher Fehler bei % -> % %', stmt, sqlstate, sqlerrm; end if;
end $$;
-- Spiel melden (x: Zusätze wie run, day, cup)
create function pg_temp.play(k text, mode text, won boolean, diff int, x jsonb default '{}') returns jsonb language sql as $$
  select api.report_cpu_match(jsonb_build_object('mode', mode, 'won', won, 'goals', case when won then 3 else 0 end, 'conceded', case when won then 1 else 3 end,
    'duration', 60, 'head', 'head:kalle', 'diff', diff) || x, 'lauf-key-' || k)
$$;
-- Grenzen zurücksetzen (Anfragen je Minute, Zeitkonto, Tagesdeckel)
create function pg_temp.fresh(u uuid) returns void language plpgsql as $$
begin
  delete from game.rate_limits where player_id = u;
  update game.progress set cpu_credit = 99999, last_cpu_at = now(), cap_cpu_coins = 0, cap_matches = 0 where player_id = u;
end $$;
-- Es vergeht Zeit am Server (im Test steht now() still: die gemerkten Zeitpunkte rücken zurück)
create function pg_temp.wait(u uuid, secs int) returns void language sql security definer as $$
  update game.progress set last_cpu_at = last_cpu_at - make_interval(secs => secs), cup_from = cup_from - make_interval(secs => secs) where player_id = u
$$;
create function pg_temp.new_minute(u uuid) returns void language sql security definer as $$ delete from game.rate_limits where player_id = u $$;
-- Cup-Runde (1 bis 3), gemeldet secs Sekunden nach der Meldung davor
create function pg_temp.round(k text, u uuid, n int, won boolean default true, x jsonb default '{}', secs int default 62) returns jsonb language plpgsql as $$
begin
  perform pg_temp.wait(u, secs);
  return pg_temp.play(k, 'cpu', won, n, '{"cup":true}' || x);
end $$;
create function pg_temp.board(u uuid) returns integer language sql as $$
  select score from game.scores where player_id = u and board = 'endless' and period = 'all'
$$;
do $g$ begin execute format('grant execute on all functions in schema %I to public', pg_my_temp_schema()::regnamespace); end $g$;

do $$
declare u uuid; v uuid; w uuid; r jsonb; r2 jsonb; k int; c0 bigint; d date := game.today();
begin
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), true) returning id into u;
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), true) returning id into v;
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), true) returning id into w;

  -- ---------- Endlos ----------
  -- Rekord zählt mit jedem Sieg, nicht erst nach der Niederlage
  perform pg_temp.login(u);
  perform pg_temp.play('a1', 'endless', true, 1, '{"run":0}'); perform pg_temp.play('a2', 'endless', true, 1, '{"run":1}');
  perform pg_temp.logout();
  assert pg_temp.board(u) = 2, 'zwei Siege stehen gleich in der Bestenliste';
  assert (select endless_best from game.progress where player_id = u) = 2, 'Bestwert nach zwei Siegen';
  -- Fünf weitere Läufe mit je zwei Siegen abbrechen, dann verlieren: es bleibt bei 2
  perform pg_temp.login(u);
  for k in 1..5 loop
    perform pg_temp.play('b' || k, 'endless', true, 1, '{"run":0}'); perform pg_temp.play('c' || k, 'endless', true, 1, '{"run":1}');
  end loop;
  perform pg_temp.play('d1', 'endless', false, 1, '{"run":0}');
  perform pg_temp.logout();
  assert pg_temp.board(u) = 2, 'abgebrochene Läufe zählen nicht zusammen: ' || pg_temp.board(u);
  -- Ein echter Lauf zählt voll; mehr behaupten, als der Server gesehen hat, bringt nichts
  perform pg_temp.fresh(u); perform pg_temp.login(u);
  for k in 0..5 loop perform pg_temp.play('e' || k, 'endless', true, case when k < 2 then 1 when k < 5 then 2 else 3 end, jsonb_build_object('run', k)); end loop;
  perform pg_temp.logout();
  assert pg_temp.board(u) = 6, 'sechs Siege am Stück: ' || pg_temp.board(u);
  perform pg_temp.login(u);
  perform pg_temp.play('f1', 'endless', false, 3, '{"run":6}'); perform pg_temp.play('f2', 'endless', true, 3, '{"run":500}');
  perform pg_temp.logout();
  assert (select endless_streak from game.progress where player_id = u) = 1 and pg_temp.board(u) = 6, 'nach der Niederlage beginnt die Serie neu';

  -- Alter Client (ohne run): ein ganzer Lauf zählt wie bisher, abgebrochene Läufe gegen leichte Gegner bringen höchstens 2
  perform pg_temp.login(v);
  for k in 1..12 loop perform pg_temp.play('g' || k, 'endless', true, 1); end loop;
  perform pg_temp.play('g13', 'endless', false, 1);
  perform pg_temp.logout();
  assert pg_temp.board(v) = 2, 'alter Client, abgebrochene Läufe: ' || pg_temp.board(v);
  perform pg_temp.fresh(v); perform pg_temp.login(v);
  for k in 0..6 loop perform pg_temp.play('h' || k, 'endless', true, case when k < 2 then 1 when k < 5 then 2 else 3 end); end loop;
  perform pg_temp.play('h7', 'endless', false, 3);
  perform api.submit_score('endless', 7);
  perform pg_temp.expect_error($q$select api.submit_score('endless', 8)$q$, 'implausible');
  perform pg_temp.logout();
  assert pg_temp.board(v) = 7, 'alter Client, ganzer Lauf: ' || pg_temp.board(v);

  -- ---------- Cup ----------
  -- Jede Runde kommt nach ihren 60 Sekunden an. Der erste Cup-Sieg des Tages bringt 300 Münzen
  perform pg_temp.login(w);
  assert api.me() ? 'cupClosed' and api.me()->>'cupClosed' is null, 'Bonus offen';
  r := pg_temp.round('p1', w, 1); assert (r->>'cupBonus')::int = 0, 'Runde 1 ohne Bonus';
  r := pg_temp.round('p2', w, 2); assert (r->>'cupBonus')::int = 0 and r->'state' ? 'cupClosed' and r->'state'->>'cupClosed' is null, 'Runde 2 ohne Bonus, noch offen';
  perform pg_temp.logout(); select coins into c0 from game.wallets where player_id = w; perform pg_temp.login(w);
  r := pg_temp.round('p3', w, 3, true, '{"facts":["cup"]}');
  assert (r->>'cupBonus')::int = 300, 'Finale gewonnen: 300 Münzen';
  assert r->'state'->>'cupClosed' = d::text and api.me()->>'cupClosed' = d::text, 'für heute geholt';
  -- dieselbe Meldung nochmal: kein zweiter Bonus. Der nächste Cup am selben Tag: auch nicht
  r2 := pg_temp.round('p3', w, 3, true, '{"facts":["cup"]}'); assert r2 = r, 'gleiche Meldung nur einmal';
  perform pg_temp.round('p4', w, 1); perform pg_temp.round('p5', w, 2);
  r := pg_temp.round('p6', w, 3); assert (r->>'cupBonus')::int = 0, 'zweiter Cup am selben Tag';
  perform pg_temp.logout();
  assert (select sum(delta) from game.ledger where player_id = w and reason = 'cup_win') = 300, 'einmal gebucht';
  assert (select coins from game.wallets where player_id = w) >= c0 + 300, 'im Kontostand';

  -- Neuer Tag: Finale ohne Cup davor, Niederlage, fehlende Runde, Spiel ohne Cup, zu kurze Runde bringen nichts
  perform pg_temp.fresh(w); update game.progress set cup_day = d - 1 where player_id = w; perform pg_temp.login(w);
  assert api.me()->>'cupClosed' is null, 'neuer Tag: wieder offen';
  r := pg_temp.round('q0', w, 3); assert (r->>'cupBonus')::int = 0, 'Finale ohne Cup davor';
  perform pg_temp.round('q1', w, 1); perform pg_temp.round('q2', w, 2, false);
  r := pg_temp.round('q3', w, 3); assert (r->>'cupBonus')::int = 0, 'nach einer Niederlage';
  perform pg_temp.round('q4', w, 1);
  r := pg_temp.round('q5', w, 3); assert (r->>'cupBonus')::int = 0, 'Runde 2 fehlt';
  perform pg_temp.round('q6', w, 1); perform pg_temp.round('q7', w, 2, true, '{"cup":false}');
  r := pg_temp.round('q8', w, 3); assert (r->>'cupBonus')::int = 0, 'Schnelles Spiel zählt nicht als Runde';
  perform pg_temp.round('q9', w, 1); perform pg_temp.round('qa', w, 2, true, '{"duration":20}');
  r := pg_temp.round('qb', w, 3); assert (r->>'cupBonus')::int = 0, 'Runde kürzer als eine Cup-Runde';
  -- Abgebrochener Cup, dann ein ganzer (dazwischen ein Schnelles Spiel): zahlt
  perform pg_temp.logout(); perform pg_temp.fresh(w); perform pg_temp.login(w);
  perform pg_temp.round('r1', w, 1); perform pg_temp.round('r2', w, 2);
  perform pg_temp.round('r3', w, 1); perform pg_temp.play('r4', 'cpu', false, 0); perform pg_temp.round('r5', w, 2);
  r := pg_temp.round('r6', w, 3); assert (r->>'cupBonus')::int = 300, 'erster Cup des neuen Tages';
  perform pg_temp.logout();

  -- Eine Runde kam verspätet zusammen mit der nächsten an: zahlt trotzdem
  update game.progress set cup_day = null where player_id = w;
  perform pg_temp.fresh(w); perform pg_temp.login(w); perform pg_temp.wait(w, 120);
  perform pg_temp.round('v1', w, 1, true, '{}', 0); perform pg_temp.round('v2', w, 2, true, '{}', 0);
  r := pg_temp.round('v3', w, 3); assert (r->>'cupBonus')::int = 300, 'Runde 1 kam erst mit Runde 2';
  perform pg_temp.logout(); update game.progress set cup_day = null where player_id = w; perform pg_temp.login(w);
  perform pg_temp.round('v4', w, 1); perform pg_temp.wait(w, 120); perform pg_temp.round('v5', w, 2, true, '{}', 0);
  r := pg_temp.round('v6', w, 3, true, '{}', 0); assert (r->>'cupBonus')::int = 300, 'Runde 2 kam erst mit dem Finale';

  -- Erfunden: 57 Meldungen, so schnell es die Grenze je Minute zulässt (20, dann eine Minute Pause), nach langer Ruhe
  perform pg_temp.logout(); perform pg_temp.fresh(w);
  update game.progress set cup_day = null where player_id = w;
  delete from game.ledger where player_id = w and reason = 'cup_win';
  perform pg_temp.login(w); perform pg_temp.wait(w, 86400);
  for k in 0..56 loop
    if k > 0 and k % 20 = 0 then perform pg_temp.wait(w, 61); perform pg_temp.new_minute(w); end if;
    r := pg_temp.round('x' || k, w, k % 3 + 1, true, '{"goals":1,"conceded":0}', 0);
    assert (r->>'cupBonus')::int = 0, 'erfundene Meldung ' || k || ': ' || r::text;
  end loop;
  perform pg_temp.logout();
  assert not exists (select 1 from game.ledger where player_id = w and reason = 'cup_win'), 'nichts gebucht';
  assert (select cup_day is null from game.progress where player_id = w), 'der Bonus bleibt für einen echten Cup offen';

  -- Tagesgrenze gegen Farmen erreicht: kein Bonus, und der Zustand sagt es vorher
  perform pg_temp.fresh(v); perform pg_temp.login(v);
  perform pg_temp.round('s1', v, 1); r := pg_temp.round('s2', v, 2); assert r->'state'->>'cupClosed' is null, 'noch offen';
  perform pg_temp.logout(); update game.progress set cap_cpu_coins = 900 where player_id = v; perform pg_temp.login(v);
  assert api.me()->>'cupClosed' = d::text, 'Münzgrenze: geschlossen';
  r := pg_temp.round('s3', v, 3); assert (r->>'cupBonus')::int = 0 and (r->>'capReached')::boolean, 'harte Grenze';
  perform pg_temp.logout(); update game.progress set cap_cpu_coins = 0, cap_matches = 79 where player_id = v; perform pg_temp.login(v);
  r := pg_temp.round('s4', v, 1); assert r->'state'->>'cupClosed' = d::text, 'letztes belohntes Spiel des Tages: geschlossen';
  perform pg_temp.logout();
  assert (select cup_day is null from game.progress where player_id = v), 'nicht als geholt eingetragen';
  assert (select coins from game.wallets where player_id = v) = (select sum(delta) from game.ledger where player_id = v and currency = 'coins'), 'Ledger = Kontostand';

  -- ---------- Tages-Challenge ----------
  -- Gestern begonnen, heute gewonnen: zählt für gestern, die von heute bleibt offen
  perform pg_temp.fresh(u); perform pg_temp.login(u);
  r := pg_temp.play('t1', 'daily', true, 2, jsonb_build_object('day', d - 1)); assert (r->>'coins')::int >= 150, 'Challenge von gestern bezahlt';
  perform pg_temp.logout();
  assert (select challenge_day from game.progress where player_id = u) = d - 1, 'als gestern eingetragen';
  perform pg_temp.login(u);
  r := pg_temp.play('t2', 'daily', true, 2, jsonb_build_object('day', d - 1)); assert (r->>'coins')::int < 150, 'gestern nur einmal';
  r := pg_temp.play('t3', 'daily', true, 2, jsonb_build_object('day', d - 9)); assert (r->>'coins')::int < 150, 'keine alten Tage nachholen';
  r := pg_temp.play('t4', 'daily', true, 2, jsonb_build_object('day', d)); assert (r->>'coins')::int >= 150, 'heute zusätzlich';
  r := pg_temp.play('t5', 'daily', true, 2, jsonb_build_object('day', d + 1)); assert (r->>'coins')::int < 150, 'morgen gilt als heute';
  r := pg_temp.play('t6', 'daily', true, 2, jsonb_build_object('day', d - 1)); assert (r->>'coins')::int < 150, 'nach heute kein gestern mehr';
  perform pg_temp.logout();
  assert (select count(*) from game.ledger where player_id = u and reason = 'challenge') = 2, 'zwei Tage, zwei Belohnungen';
  -- Alter Client ohne Tag: heute
  perform pg_temp.fresh(v); perform pg_temp.login(v);
  r := pg_temp.play('u1', 'daily', true, 2); assert (r->>'coins')::int >= 150, 'ohne Tag zählt heute';
  perform pg_temp.logout();
  assert (select challenge_day from game.progress where player_id = v) = d, 'ohne Tag: heute eingetragen';
end $$;
rollback;
