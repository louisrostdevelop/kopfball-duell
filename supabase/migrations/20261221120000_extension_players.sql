-- =====================================================================================
-- Spieler der Chrome-Erweiterung nie einzeln zeigen (Vorgabe des Chrome Web Store): Wer sie je benutzt hat, bekommt ein
-- Kennzeichen und fehlt im Live-Verlauf (api.admin_feed), auch mit seinen Besuchen auf der Webseite und rückwirkend.
-- In allen Summen (api.admin_stats, Push) zählt er weiter mit.
-- Die Erweiterung meldet sich mit first_visit und src "chrome-extension" (js/app/track.js); ältere Clients unverändert.
-- =====================================================================================

alter table game.players add column if not exists used_extension boolean not null default false;
update game.players p set used_extension = true
 where not p.used_extension and exists (
   select 1 from game.events e where e.player_id = p.id and e.kind = 'first_visit' and e.data->>'src' = 'chrome-extension');

-- Wie 20261116120000_match_diff.sql, dazu das Kennzeichen
create or replace function api.track(kind text, data jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); k text := track.kind; d jsonb := coalesce(track.data, '{}'); c jsonb := '{}'; f text; v jsonb;
  allowed text[]; need text[];
  match_modes constant text[] := array['cpu', 'cup', 'career', 'endless', 'daily', 'training', 'local', 'friends', 'casual', 'ranked', 'other'];
  net_modes constant text[] := array['friends', 'casual', 'ranked'];
  refs constant text[] := array['direct', 'invite', 'reddit', 'google', 'bing', 'duckduckgo', 'youtube', 'tiktok', 'instagram', 'facebook', 'x', 'discord', 'other'];
begin
  perform game.limit_rate(p, 'track', 200, interval '1 hour');
  if jsonb_typeof(d) <> 'object' or octet_length(d::text) > 300 then perform game.fail('bad_event'); end if;
  case k
    when 'first_visit'  then allowed := array['src', 'ref'];          need := array['ref'];
    when 'visit'        then allowed := array[]::text[];              need := array[]::text[];
    when 'match_start'  then allowed := array['mode', 'diff'];        need := array['mode'];
    when 'match_end'    then allowed := array['mode', 'done', 'goals', 'conceded', 'dur_s', 'diff']; need := array['mode', 'done'];
    when 'search_start' then allowed := array['mode'];                need := allowed;
    when 'search_end'   then allowed := array['mode', 'outcome', 'wait_s']; need := allowed;
    when 'net_result'   then allowed := array['mode', 'path'];        need := allowed;
    when 'lobby'        then allowed := array['action'];              need := allowed;
    when 'abort'        then allowed := array['mode', 'reason'];      need := allowed;
    else perform game.fail('bad_event');
  end case;
  for f, v in select * from jsonb_each(d) loop
    if not f = any (allowed) then perform game.fail('bad_event'); end if;
    if not (case
      when f = 'mode' and k in ('match_start', 'match_end') then v #>> '{}' = any (match_modes)
      when f = 'mode' and k in ('search_start', 'search_end') then v #>> '{}' in ('casual', 'ranked')
      when f = 'mode' then v #>> '{}' = any (net_modes)
      when f = 'done' then jsonb_typeof(v) = 'boolean'
      when f = 'outcome' then v #>> '{}' in ('matched', 'cancel', 'error')
      when f in ('goals', 'conceded') then case when jsonb_typeof(v) = 'number' then (v #>> '{}')::numeric between 0 and 99 and (v #>> '{}')::numeric = trunc((v #>> '{}')::numeric) else false end
      when f = 'diff' then case when jsonb_typeof(v) = 'number' then (v #>> '{}')::numeric in (0, 1, 2, 3) else false end
      when f = 'dur_s' then case when jsonb_typeof(v) = 'number' then (v #>> '{}')::numeric between 0 and 3600 else false end
      when f = 'wait_s' then case when jsonb_typeof(v) = 'number' then (v #>> '{}')::numeric between 0 and 3600 else false end
      when f = 'path' then v #>> '{}' in ('direct', 'relay', 'failed')
      when f = 'action' then v #>> '{}' in ('created', 'joined', 'started')
      when f = 'reason' then v #>> '{}' in ('dropped', 'opp_gone', 'void', 'desync')
      when f = 'src' then case when jsonb_typeof(v) = 'string' then v #>> '{}' ~ '^[a-z0-9_-]{1,40}$' else false end
      when f = 'ref' then v #>> '{}' = any (refs)
      else false end)
    then perform game.fail('bad_event'); end if;
    -- Warte- und Spielzeit als ganze Sekunden, Computer-Stärke als ganze Zahl, alles andere wie geprüft
    c := c || jsonb_build_object(f, case when f in ('wait_s', 'dur_s', 'diff') then to_jsonb(round((v #>> '{}')::numeric)::integer) else v end);
  end loop;
  if exists (select 1 from unnest(need) x where not c ? x) then perform game.fail('bad_event'); end if;
  -- vor den Abbrüchen unten: auch wenn dieser Besuch nicht mehr zählt
  if k = 'first_visit' and c->>'src' = 'chrome-extension' then
    update game.players set used_extension = true where id = p and not used_extension;
  end if;
  if k = 'first_visit' and (exists (select 1 from game.events e where e.player_id = p and e.kind = 'first_visit')
                            or (select created_at from game.players where id = p) < now() - interval '1 day') then
    return jsonb_build_object('ok', true, 'stored', false);
  end if;
  if k = 'visit' and exists (select 1 from game.events e where e.player_id = p and e.kind = 'visit'
                              and e.created_at >= game.berlin_start(game.berlin_day(now()))) then
    return jsonb_build_object('ok', true, 'stored', false);
  end if;
  insert into game.events (player_id, kind, data) values (p, k, c);
  return jsonb_build_object('ok', true, 'stored', true);
end $$;

revoke all on function api.track(text, jsonb) from public, anon;
grant execute on function api.track(text, jsonb) to authenticated;

-- Wie 20261114120000_admin_feed.sql, dazu nur Spieler, deren Herkunft gemeldet ist (first_visit oder visit; die
-- Erweiterung schickt visit erst nach dem Kennzeichen), und ohne Spieler der Erweiterung. So erscheint auch in den
-- Sekunden zwischen Konto und erster Meldung niemand.
create or replace function game.feed_items(t_from timestamptz, t_to timestamptz)
returns table (pid uuid, at timestamptz, ord bigint, kind text, data jsonb)
language sql stable set search_path = '' as $$
  select x.pid, x.at, x.ord, x.kind, x.data from (
    select e.player_id as pid, e.created_at as at, e.id as ord, e.kind, e.data from game.events e
     where e.created_at >= t_from and e.created_at < t_to
    union all select pl.id, pl.created_at, 0, 'account', '{}'::jsonb from game.players pl
     where pl.created_at >= t_from and pl.created_at < t_to
    union all select s.pid, m.created_at, 0, 'online',
                     jsonb_build_object('mode', m.mode, 'started', m.p1_started_at is not null and m.p2_started_at is not null, 'status', m.status)
      from game.matches m cross join lateral (values (m.p1), (m.p2)) s(pid)
     where m.created_at >= t_from and m.created_at < t_to
  ) x
  where not game.stat_hidden(x.pid)
    and exists (select 1 from game.events v where v.player_id = x.pid and v.kind in ('first_visit', 'visit'))
    and not exists (select 1 from game.players pl where pl.id = x.pid and pl.used_extension)
$$;
revoke execute on function game.feed_items(timestamptz, timestamptz) from public;
