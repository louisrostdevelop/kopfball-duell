-- =====================================================================================
-- Toranimation „Jedes Tor eine andere“: die Reihenfolge reist zum Anpfiff mit (goalfxs), damit beide Seiten bei jedem Tor
-- dieselbe zeigen. Die Wahl selbst (gemeinsam und je Kopf) steht in game.players.prefs (api.set_prefs), dafür ändert sich nichts.
-- =====================================================================================

-- Wie 20261105120400_api_online.sql, neu: goalfxs (nur Besessenes, höchstens 12, in der Reihenfolge des Spielers)
create or replace function game.clean_cos(p uuid, c jsonb) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'shoes', (select i.item_id from game.inventory i join game.items x on x.id = i.item_id where i.player_id = p and i.item_id = c->>'shoes' and x.kind = 'shoes'),
    'goalfx', (select i.item_id from game.inventory i join game.items x on x.id = i.item_id where i.player_id = p and i.item_id = c->>'goalfx' and x.kind = 'goalfx'),
    'goalfxs', (select jsonb_agg(i.item_id order by e.n) from jsonb_array_elements_text(case when jsonb_typeof(c->'goalfxs') = 'array' then c->'goalfxs' else '[]' end) with ordinality e(id, n)
                  join game.inventory i on i.player_id = p and i.item_id = e.id join game.items x on x.id = i.item_id and x.kind = 'goalfx' where e.n <= 12),
    'title', (select i.item_id from game.inventory i join game.items x on x.id = i.item_id where i.player_id = p and i.item_id = c->>'title' and x.kind = 'title'),
    'frame', (select i.item_id from game.inventory i join game.items x on x.id = i.item_id where i.player_id = p and i.item_id = c->>'frame' and x.kind = 'frame'),
    'emotes', (select coalesce(jsonb_agg(e), '[]') from (select e from jsonb_array_elements_text(case when jsonb_typeof(c->'emotes') = 'array' then c->'emotes' else '[]' end) e
                where (e not like '%:%' and char_length(e) <= 4)
                   or exists (select 1 from game.inventory i join game.items x on x.id = i.item_id where i.player_id = p and i.item_id = e and x.kind in ('emote', 'emoji'))
                limit 4) q)))
$$;
