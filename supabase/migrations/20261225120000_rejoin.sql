-- =====================================================================================
-- Gegnersuche: neu anmelden, während noch eine alte Paarung offen ist (Seite neu geladen, gleich wieder gesucht). Bisher
-- nahm api.queue_join nur die eigene Zeile zurück: die Gegenseite wartete 25 s auf eine Verbindung, danach fanden sich
-- die beiden eine Minute lang nicht. Jetzt macht das Anmelden ein noch nicht angepfiffenes Spiel ungültig, nach denselben
-- Regeln wie api.queue_leave (game.void_unstarted): die Gegenseite sieht es und sucht weiter, keine Sperre.
-- =====================================================================================

-- Wie 20261223120000_both_gone.sql, dazu: alte Paarung ohne Anpfiff
create or replace function api.queue_join(queue_mode text, head text, cos jsonb default null, client_version integer default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); lvl integer; anon boolean; s integer := game.current_season(); m uuid; mt game.matches;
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
  -- erst das Spiel sperren, dann die Warteschlange (Reihenfolge wie api.match_abort, sonst Deadlock)
  select match_id into m from game.match_queue where player_id = p;
  if m is not null then
    select * into mt from game.matches where id = m for update;
  else
    -- genau jetzt gepaart? Dann ist die eigene Zeile schon gesperrt: nicht auf das Spiel warten (wie api.queue_leave)
    select match_id into m from game.match_queue where player_id = p for update;
    select * into mt from game.matches where id = m for update skip locked;
  end if;
  if mt.id is not null then perform game.void_unstarted(mt, p); end if;
  insert into game.match_queue as q (player_id, mode, mmr, head_id, cos, ver)
  values (p, queue_mode, case when queue_mode = 'ranked' then game.rating_of(p, s) else 0 end, head, game.clean_cos(p, coalesce(cos, '{}')), coalesce(client_version, 0))
  on conflict (player_id) do update set mode = excluded.mode, mmr = excluded.mmr, head_id = excluded.head_id, cos = excluded.cos, ver = excluded.ver,
    enqueued_at = now(), seen_at = now(), match_id = null;
  return jsonb_build_object('queued', true);
end $$;
revoke all on function api.queue_join(text, text, jsonb, integer) from public, anon;
grant execute on function api.queue_join(text, text, jsonb, integer) to authenticated;
