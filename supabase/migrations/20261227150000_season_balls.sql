-- Güterzug, Frühstückstisch und Dschungeltempel hat jeder von Anfang an (js/content/config.js). Nach den vier Saison-Arenen
-- steht darum in den Saisons 5 bis 7 je ein legendärer Ball auf der letzten Stufe.
-- game.new_season sonst wie 20261222120000_auto_season.sql. Schon angelegte Saisons bleiben, wie sie sind.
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
    from (select greatest(now(), last_end) as st) x;
  return n;
end $$;
revoke execute on function game.new_season(boolean) from public;
