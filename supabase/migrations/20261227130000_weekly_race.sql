-- Wochenaufgaben: fragen zwei Geräte oder Tabs in einer neuen Woche gleichzeitig zum ersten Mal, bleibt der Fortschritt, den
-- die erste Anfrage schon eingetragen hat. Bisher setzte die zweite die Aufgaben wieder auf 0.

-- Wie 20261105120300_api_economy.sql, geschrieben wird nur noch, wenn die Woche nicht schon ausgelost ist
create or replace function game.ensure_weekly(p uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w jsonb; wk text := game.week();
begin
  select weekly into w from game.progress where player_id = p;
  if w->>'week' = wk then return w; end if;
  select jsonb_build_object('week', wk, 'heads', '[]'::jsonb, 'list', coalesce(jsonb_agg(jsonb_build_object('id', d->>'id', 'n', (d->>'n')::integer, 'prog', 0, 'done', false,
           'reward', (d->>'reward')::integer) order by md5(wk || (d->>'id'))), '[]'))
    into w from (select d from jsonb_array_elements(game.cfg('weekly_defs')) d order by md5(wk || (d->>'id')) limit 5) x;
  -- Hat eine gleichzeitige Anfrage die Woche schon ausgelost, gilt deren Stand samt Fortschritt
  update game.progress set weekly = w where player_id = p and weekly->>'week' is distinct from wk;
  return coalesce((select weekly from game.progress where player_id = p and weekly->>'week' = wk), w);
end $$;
