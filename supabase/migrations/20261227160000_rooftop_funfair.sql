-- Dachterrasse und Jahrmarkt: hat jeder von Anfang an (js/content/config.js), darum ohne Preis und nicht im Saison-Pass.
-- Werte wie in catalog.sql, das sie bei jedem Einspielen auffrischt.
insert into game.items (id, kind, rarity, price_coins, price_gems, meta) values
  ('arena:dach', 'arena', 'basis', 0, null, '{"name":"Dachterrasse"}'::jsonb),
  ('arena:jahrmarkt', 'arena', 'basis', 0, null, '{"name":"Jahrmarkt"}'::jsonb)
on conflict (id) do nothing;
