-- Neue Avatar-Rahmen im Saison-Pass: vier Stufen hinter der bisherigen letzten (950 Punkte), je ein Rahmen gratis und Premium.
-- Die Stufen davor bleiben Wort für Wort gleich. Abgeholtes merkt sich der Pass über die Nummer der Stufe, darum nur anhängen.

-- Der Lichterkranz ist ein Winter-Rahmen: nur in Saisons, die von November bis Januar beginnen, sonst 200 Münzen.
create or replace function game.season_frames(st timestamptz) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_array(
    jsonb_build_object('points', 1100, 'premium', jsonb_build_object('item', 'frame:regenbogen'), 'free',
      case when extract(month from st at time zone 'Europe/Berlin') in (11, 12, 1) then jsonb_build_object('item', 'frame:lichter') else jsonb_build_object('coins', 200) end),
    jsonb_build_object('points', 1250, 'free', jsonb_build_object('item', 'frame:donut'), 'premium', jsonb_build_object('item', 'frame:gespenst')),
    jsonb_build_object('points', 1400, 'free', jsonb_build_object('item', 'frame:liane'), 'premium', jsonb_build_object('item', 'frame:orbit')),
    jsonb_build_object('points', 1550, 'free', jsonb_build_object('item', 'frame:krake'), 'premium', jsonb_build_object('item', 'frame:burg')))
$$;
revoke execute on function game.season_frames(timestamptz) from public;

-- Wie 20261227150000_season_balls.sql, dazu die Rahmen-Stufen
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
                when 5 then '{"item":"ball:galaxie"}'::jsonb when 6 then '{"item":"ball:iceout"}'::jsonb
                when 7 then '{"item":"ball:orakel"}'::jsonb
                else '{"chest":"gold"}'::jsonb end))
    || game.season_frames(st)
    from (select greatest(now(), last_end) as st) x;
  return n;
end $$;
revoke execute on function game.new_season(boolean) from public;

-- Laufende und schon angelegte Saisons mit dem üblichen Pass bekommen die Stufen auch; von Hand geänderte bleiben, wie sie sind.
update game.seasons set pass = pass || game.season_frames(starts_at)
 where ends_at > now() and jsonb_array_length(pass) = 9 and (pass->8->>'points')::integer = 950;
