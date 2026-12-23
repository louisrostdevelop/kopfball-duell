-- =====================================================================================
-- Freunde: hinzufügen per Kennung (auch Gäste ohne Namen), Namen oder Link, online sehen, einladen, Bilanz.
--  - Nach außen gibt es nur die Kennung (social.code), nie die Konto-ID. Mit der Kennung lässt sich nur anfragen. Wer nicht
--    befreundet ist, erfährt nichts, auch nicht, ob abgelehnt oder blockiert wurde: die Antwort bleibt „pending“.
--  - Lebenszeichen, Einladungen und offene Anfragen kommen über eine Abfrage (api.friend_sync). Wie oft gefragt wird, sagt
--    die Antwort (next), einstellbar in game.config friends_poll ohne neue Webseite.
--  - Bilanz: zählt nur, wenn beide für dasselbe Spiel dasselbe Ergebnis melden.
-- Alte Seiten rufen nichts davon auf. Neue Seiten ohne diese Migration blenden die Freunde aus (Funktion unbekannt).
-- =====================================================================================

insert into game.config (key, value) values
  ('friends_poll', '{"busy": 5, "near": 12, "far": 30, "alone": 120, "game": 60, "hidden": 60}'),   -- Sekunden bis zur nächsten Abfrage
  ('friends_online_secs', '130'),   -- so lange gilt ein Lebenszeichen (länger als die seltenste Abfrage mit Freunden)
  ('friend_invite_secs', '120'),    -- Einladung gültig
  ('friend_invite_game_secs', '300')  -- Einladung gültig, wenn der andere gerade spielt
on conflict (key) do nothing;

-- ---------- Tabellen ----------
create table if not exists game.social (
  player_id uuid primary key references game.players (id) on delete cascade,
  code text not null unique,                 -- Kennung für Anfragen
  link text unique,                          -- Freundes-Link: wer ihn öffnet, ist nach einem Tipp befreundet
  link_until timestamptz,
  link_uses integer not null default 0,
  visible boolean not null default true,     -- Online-Status zeigen
  nick text,                                 -- Name im Spiel (nicht eindeutig)
  head text,
  state text not null default 'off' check (state in ('menu', 'game', 'off')),
  seen_at timestamptz,
  tabs jsonb not null default '{}'           -- offene Tabs: Kennung -> [letztes Lebenszeichen (Unix), Laden des Tabs]
);
alter table game.social set (fillfactor = 70);

alter table game.friends add column if not exists label text;   -- offene Anfrage: Name, unter dem der Anfragende den anderen kennt

-- Abgelehnt (bis until) oder blockiert: Anfragen von other_id bleiben unsichtbar
create table if not exists game.friend_mutes (
  player_id uuid not null references game.players (id) on delete cascade,
  other_id uuid not null references game.players (id) on delete cascade,
  blocked boolean not null default false,
  label text,
  until timestamptz,
  primary key (player_id, other_id)
);
create index if not exists friend_mutes_other on game.friend_mutes (other_id);

-- Höchstens eine laufende Einladung je Spieler (er hat auch nur einen Raum)
create table if not exists game.friend_invites (
  from_id uuid primary key references game.players (id) on delete cascade,
  to_id uuid not null references game.players (id) on delete cascade,
  room text not null,
  status text not null default 'open' check (status in ('open', 'accepted', 'later')),
  expires_at timestamptz not null,
  tab text                                   -- Tab mit dem offenen Raum: ist er zu, gilt die Einladung nicht
);
create index if not exists friend_invites_to on game.friend_invites (to_id);

-- Bilanz je Paar (a < b), last: letzte fünf Ergebnisse [Tore a, Tore b], neueste zuerst
create table if not exists game.friend_pairs (
  a uuid not null references game.players (id) on delete cascade,
  b uuid not null references game.players (id) on delete cascade,
  wins_a integer not null default 0,
  wins_b integer not null default 0,
  draws integer not null default 0,
  last jsonb not null default '[]',
  primary key (a, b),
  check (a < b)
);
create index if not exists friend_pairs_b on game.friend_pairs (b);

-- Meldungen der letzten 24 h: die erste wartet auf die der Gegenseite
create table if not exists game.friend_reports (
  a uuid not null references game.players (id) on delete cascade,
  b uuid not null references game.players (id) on delete cascade,
  key text not null,
  by_a boolean not null,
  goals_a integer not null,
  goals_b integer not null,
  status text not null default 'waiting' check (status in ('waiting', 'counted', 'void')),
  created_at timestamptz not null default now(),
  primary key (a, b, key)
);
create index if not exists friend_reports_b on game.friend_reports (b);
create index if not exists friend_reports_created on game.friend_reports (created_at);

do $$ declare t text; begin
  foreach t in array array['social', 'friend_mutes', 'friend_invites', 'friend_pairs', 'friend_reports'] loop
    execute format('alter table game.%I enable row level security', t);
    execute format('revoke all on game.%I from public, anon, authenticated', t);
    execute format('grant select on game.%I to service_role', t);
  end loop;
end $$;

-- ---------- Bausteine ----------
create or replace function game.social_of(p uuid) returns game.social
language plpgsql security definer set search_path = '' as $$
declare s game.social;
begin
  select * into s from game.social where player_id = p;
  if s.player_id is null then
    -- die ersten 12 Stellen einer UUID sind reiner Zufall (48 Bit)
    insert into game.social (player_id, code) values (p, left(replace(gen_random_uuid()::text, '-', ''), 12)) on conflict (player_id) do nothing;
    select * into s from game.social where player_id = p;
  end if;
  return s;
end $$;

create or replace function game.friend_by_code(c text) returns uuid
language sql stable security definer set search_path = '' as $$ select player_id from game.social where code = c $$;

-- Name im Spiel: höchstens 12 Zeichen, Buchstaben (auch kyrillisch), Ziffern, einfache Zeichen; Wortfilter wie api.set_name
create or replace function game.clean_nick(n text) returns text
language sql stable security definer set search_path = '' as $$
  select case when x = '' or exists (select 1 from game.banned_words w where position(w.word in lower(x)) > 0) then null else x end
    from (select btrim(left(regexp_replace(coalesce(n, ''), '[^A-Za-z0-9À-ÖØ-öø-ɏЀ-ӿ _.\-]', '', 'g'), 12)) x) q
$$;

-- Was Freunde (und wer eine Anfrage bekommt) sehen: Kennung, Name, Kopf
create or replace function game.friend_card(p uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', s.code, 'name', coalesce(s.nick, pl.name), 'head', s.head)
    from game.social s join game.players pl on pl.id = s.player_id where s.player_id = p
$$;

-- on, game, sonst nur grob: today, week, old. null = zeigt den Status nicht oder war mit dieser Version noch nie da
create or replace function game.friend_state(s game.social) returns text
language sql stable security definer set search_path = '' as $$
  select case when not s.visible or s.seen_at is null then null
              when s.state <> 'off' and s.seen_at > now() - make_interval(secs => game.cfg_int('friends_online_secs')) then case s.state when 'game' then 'game' else 'on' end
              when s.seen_at > now() - interval '1 day' then 'today'
              when s.seen_at > now() - interval '7 days' then 'week' else 'old' end
$$;

-- Tabs, die sich in der Frist gemeldet haben
create or replace function game.live_tabs(tabs jsonb) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(e.key, e.value), '{}') from jsonb_each(tabs) e
   where (e.value->>0)::bigint > extract(epoch from now()) - game.cfg_int('friends_online_secs')
$$;
-- Kennung des Tabs aus „Kennung-Laden“; null = keine oder ungültig
create or replace function game.tab_id(tab text) returns text
language sql immutable security definer set search_path = '' as $$ select case when tab ~ '^[a-z0-9]{8}-[a-z0-9]{4}$' then left(tab, 8) end $$;
-- Einladung offen, und der Tab mit dem Raum ist noch da? Nach dem Neuladen des Tabs gilt sie wieder
create or replace function game.invite_open(i game.friend_invites) returns boolean
language sql stable security definer set search_path = '' as $$
  select i.status = 'open' and i.expires_at > now()
     and (i.tab is null or exists (select 1 from game.social s where s.player_id = i.from_id and game.live_tabs(s.tabs) ? i.tab))
$$;

create or replace function game.are_friends(x uuid, y uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from game.friends where player_id = x and friend_id = y and status = 'accepted')
$$;
-- Will p von other gerade nichts hören?
create or replace function game.friend_muted(p uuid, other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from game.friend_mutes where player_id = p and other_id = other and (blocked or until > now()))
$$;
create or replace function game.lock_friends(x uuid, y uuid) returns void
language sql security definer set search_path = '' as $$
  select pg_advisory_xact_lock(hashtextextended('friends:' || least(x, y) || greatest(x, y), 0))
$$;

-- Bilanz aus Sicht von p; null = noch kein gezähltes Spiel
create or replace function game.friend_record(p uuid, other uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when p = x.a then jsonb_build_object('w', x.wins_a, 'l', x.wins_b, 'd', x.draws, 'last', x.last)
              else jsonb_build_object('w', x.wins_b, 'l', x.wins_a, 'd', x.draws,
                'last', (select coalesce(jsonb_agg(jsonb_build_array(e.v->1, e.v->0) order by e.n), '[]') from jsonb_array_elements(x.last) with ordinality e(v, n))) end
    from game.friend_pairs x where x.a = least(p, other) and x.b = greatest(p, other)
$$;

create or replace function game.befriend(x uuid, y uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from game.friends where player_id = x and friend_id <> y) >= 200
     or (select count(*) from game.friends where player_id = y and friend_id <> x) >= 200 then perform game.fail('too_many_friends'); end if;
  delete from game.friend_mutes where (player_id = x and other_id = y) or (player_id = y and other_id = x);
  insert into game.friends (player_id, friend_id, status) values (x, y, 'accepted'), (y, x, 'accepted')
  on conflict (player_id, friend_id) do update set status = 'accepted', label = null;
end $$;

-- Anfragen oder, wenn der andere schon angefragt hat, bestätigen. „pending“ heißt auch: abgelehnt oder blockiert.
-- Unbekannt kommt als { error }: ein Fehler nähme das Zählen in game.limit_rate zurück, und Raten wäre unbegrenzt
create or replace function game.friend_ask(p uuid, f uuid, lab text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if f is null or f = p then return jsonb_build_object('error', 'unknown_player'); end if;
  perform game.social_of(p); perform game.social_of(f);
  perform game.lock_friends(p, f);
  if game.are_friends(p, f) then return jsonb_build_object('status', 'accepted'); end if;
  delete from game.friend_mutes where player_id = p and other_id = f;   -- wer selbst anfragt, will wieder
  if exists (select 1 from game.friends where player_id = f and friend_id = p and status = 'pending') then
    perform game.befriend(p, f);
    return jsonb_build_object('status', 'accepted');
  end if;
  if (select count(*) from game.friends where player_id = p) >= 200 then return jsonb_build_object('error', 'too_many_friends'); end if;
  insert into game.friends (player_id, friend_id, status, label) values (p, f, 'pending', game.clean_nick(lab)) on conflict do nothing;
  return jsonb_build_object('status', 'pending');
end $$;

-- ---------- Hinzufügen, entfernen, blockieren ----------
create or replace function api.friend_ask(friend text, label text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me();
begin
  perform game.limit_rate(p, 'friend_ask', 40, interval '1 hour');
  return game.friend_ask(p, game.friend_by_code(friend), label);
end $$;

-- Wie 20261105120400_api_online.sql, dazu Ablehnen und Blockieren (game.friend_ask)
create or replace function api.friend_request(friend_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); f uuid; n text;
begin
  perform game.limit_rate(p, 'friend_request', 20, interval '1 hour');
  select id, name into f, n from game.players where name is not null and lower(name) = lower(btrim(friend_name));   -- passt zum Teilindex players_name_key
  return game.friend_ask(p, f, n);
end $$;

-- Wie bisher, aber ohne stummgeschaltete Anfragen, und „zuletzt da“ nur als Tag und nur, wenn der andere es zeigt
create or replace function api.friends() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'friends', coalesce((select jsonb_agg(jsonb_build_object('name', pl.name, 'level', pl.level, 'title', pl.title, 'frame', pl.frame,
                   'lastSeen', case when coalesce(s.visible, true) then date_trunc('day', pl.last_seen_at) end) order by pl.name)
                 from game.friends f join game.players pl on pl.id = f.friend_id left join game.social s on s.player_id = pl.id
                 where f.player_id = auth.uid() and f.status = 'accepted'), '[]'),
    'incoming', coalesce((select jsonb_agg(pl.name order by f.created_at) from game.friends f join game.players pl on pl.id = f.player_id
                 where f.friend_id = auth.uid() and f.status = 'pending' and not game.friend_muted(auth.uid(), f.player_id)), '[]'))
$$;

-- how: remove (Freund oder eigene Anfrage), decline (Anfrage 30 Tage nicht mehr zeigen), block, unblock
-- Die offene Anfrage der Gegenseite bleibt dabei stehen, sonst sähe sie an ihrer Liste, dass sie abgelehnt wurde
create or replace function api.friend_drop(friend text, how text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); f uuid := game.friend_by_code(friend); lab text;
begin
  perform game.limit_rate(p, 'friend_drop', 60, interval '1 hour');
  if how is null or how not in ('remove', 'decline', 'block', 'unblock') then perform game.fail('bad_mode'); end if;
  if f is null or f = p then return jsonb_build_object('ok', true); end if;
  perform game.lock_friends(p, f);
  if how = 'unblock' then
    delete from game.friend_mutes where player_id = p and other_id = f;
  else
    if how in ('decline', 'block') then
      lab := game.friend_card(f)->>'name';
      insert into game.friend_mutes (player_id, other_id, blocked, label, until) values (p, f, how = 'block', lab, now() + interval '30 days')
      on conflict (player_id, other_id) do update set blocked = game.friend_mutes.blocked or excluded.blocked, until = excluded.until;
    end if;
    if how <> 'decline' then
      delete from game.friends where (player_id = p and friend_id = f) or (player_id = f and friend_id = p and status = 'accepted');
      delete from game.friend_invites where (from_id = p and to_id = f) or (from_id = f and to_id = p);
    end if;
    -- der Freundes-Link kann beim Blockierten liegen, und mit einem zweiten Konto käme er wieder herein
    if how = 'block' then update game.social set link = null, link_until = null where player_id = p; end if;
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- Freundes-Link: 7 Tage und 20 Freunde gültig, danach entsteht ein neuer ----------
create or replace function api.friend_link() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); s game.social;
begin
  perform game.limit_rate(p, 'friend_link', 30, interval '1 hour');
  perform game.social_of(p);
  update game.social set link = left(replace(gen_random_uuid()::text, '-', ''), 12) || right(gen_random_uuid()::text, 12), link_until = now() + interval '7 days', link_uses = 0
   where player_id = p and (link is null or link_until < now() + interval '1 day' or link_uses >= 20);
  select * into s from game.social where player_id = p;
  return jsonb_build_object('link', s.link);
end $$;

-- Erst ansehen (von wem ist der Link?), mit confirm befreundet. Ungültig, abgelaufen und blockiert sind nicht zu unterscheiden
-- und zählen zur Begrenzung (deshalb { error } statt Fehler, siehe game.friend_ask)
create or replace function api.friend_link_use(link text, confirm boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); s game.social; done boolean;
begin
  perform game.limit_rate(p, 'friend_link_use', 30, interval '1 hour');
  select * into s from game.social x where x.link = friend_link_use.link and x.link_until > now();
  -- Sperren in derselben Reihenfolge wie beim Blockieren (friend_drop): erst das Paar, dann die Zeile, danach neu lesen
  if confirm and s.player_id is not null and s.player_id <> p then
    perform game.social_of(p);
    perform game.lock_friends(p, s.player_id);
    select * into s from game.social x where x.link = friend_link_use.link and x.link_until > now() for update;
  end if;
  if s.player_id is null or exists (select 1 from game.friend_mutes where player_id = s.player_id and other_id = p and blocked) then return jsonb_build_object('error', 'link_expired'); end if;
  if s.player_id = p then return jsonb_build_object('status', 'own'); end if;
  done := game.are_friends(p, s.player_id);
  if not done and s.link_uses >= 20 then return jsonb_build_object('error', 'link_expired'); end if;
  if confirm and not done then
    perform game.befriend(p, s.player_id);
    update game.social set link_uses = link_uses + 1 where player_id = s.player_id;
    done := true;
  end if;
  return jsonb_build_object('status', case when done then 'accepted' else 'open' end, 'friend', game.friend_card(s.player_id));
end $$;

create or replace function api.friend_visible(show boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me();
begin
  perform game.limit_rate(p, 'friend_visible', 30, interval '1 hour');
  perform game.social_of(p);
  update game.social set visible = coalesce(show, true) where player_id = p;
  return jsonb_build_object('visible', coalesce(show, true));
end $$;

-- ---------- Einladen ----------
-- Hat der andere gerade selbst eingeladen, kommt sein Raum zurück (status join): beide wollen dasselbe
create or replace function api.friend_invite(friend text, room text, tab text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); f uuid := game.friend_by_code(friend); s game.social; r text; st text; secs integer;
begin
  perform game.limit_rate(p, 'friend_invite', 12, interval '1 minute');
  if room is null or room !~ '^[a-z0-9]{4}$' then perform game.fail('bad_room'); end if;
  if f is null or not game.are_friends(p, f) then perform game.fail('not_friends'); end if;
  perform game.limit_rate(p, 'invite:' || friend, 8, interval '10 minutes');   -- niemanden mit Einladungen zuschütten
  perform game.lock_friends(p, f);
  update game.friend_invites i set status = 'accepted' where i.from_id = f and i.to_id = p and game.invite_open(i) returning i.room into r;
  if r is not null then
    delete from game.friend_invites where from_id = p;
    return jsonb_build_object('status', 'join', 'room', r);
  end if;
  select * into s from game.social where player_id = f;
  st := game.friend_state(s);
  -- ob jemand gerade spielt, verrät die Dauer nur, wenn er es zeigt
  secs := game.cfg_int(case when st = 'game' then 'friend_invite_game_secs' else 'friend_invite_secs' end);
  insert into game.friend_invites as i (from_id, to_id, room, expires_at, tab) values (p, f, friend_invite.room, now() + make_interval(secs => secs), game.tab_id(friend_invite.tab))
  on conflict (from_id) do update set to_id = excluded.to_id, room = excluded.room, status = 'open', expires_at = excluded.expires_at, tab = excluded.tab;
  return jsonb_build_object('status', 'sent', 'left', secs, 'st', st);
end $$;

-- Annehmen beendet die eigene Einladung: man ist jetzt beim anderen. Nach dem Annehmen doch verhindert (schon im Spiel): yes = false
create or replace function api.friend_answer(friend text, yes boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); f uuid := game.friend_by_code(friend); r text;
begin
  perform game.limit_rate(p, 'friend_answer', 30, interval '1 minute');
  if f is null then perform game.fail('invite_gone'); end if;
  perform game.lock_friends(p, f);
  update game.friend_invites i set status = case when yes then 'accepted' else 'later' end
   where i.from_id = f and i.to_id = p and (game.invite_open(i) or (not yes and i.status = 'accepted')) returning i.room into r;
  if r is null then perform game.fail('invite_gone'); end if;
  if yes then delete from game.friend_invites where from_id = p; end if;
  return case when yes then jsonb_build_object('room', r) else jsonb_build_object('ok', true) end;
end $$;

-- Lobby verlassen oder jemand ist da: Einladung dieses Tabs zurücknehmen
create or replace function api.friend_invite_end(tab text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); k text := game.tab_id(tab);
begin
  delete from game.friend_invites i where i.from_id = p and (k is null or i.tab is null or i.tab = k);
  return jsonb_build_object('ok', true);
end $$;

-- ---------- Lebenszeichen und alles, was sich geändert hat, in einer kleinen Antwort ----------
-- st: menu, game, hidden (Tab verdeckt, gilt als da), off (Seite zu). list: auch die Liste (Freunde-Bildschirm, sig geändert)
-- tab: „Kennung-Laden“. off gilt nur für dieses Laden dieses Tabs: ein zweiter Tab hält online, und kommt off erst nach dem
-- Neuladen an, zählt es nicht mehr (ohne tab wirkungslos)
create or replace function api.friend_sync(st text, head text default null, nick text default null, list boolean default false, tab text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); s game.social; now_st text := case st when 'game' then 'game' when 'off' then 'off' else 'menu' end; h text; n text; poll jsonb;
  friends integer; online integer; req integer; inv jsonb; own jsonb; res jsonb; sig text;
  k text := game.tab_id(tab); load text := right(tab, 4); stamp jsonb := '{}';
begin
  if st is null or st not in ('menu', 'game', 'hidden', 'off') then perform game.fail('bad_mode'); end if;
  perform game.limit_rate(p, 'friend_sync', 60, interval '1 minute');
  s := game.social_of(p);
  if st = 'off' then
    update game.social x set tabs = game.live_tabs(x.tabs) - k, state = case when game.live_tabs(x.tabs) - k = '{}' then 'off' else 'menu' end, seen_at = now()
     where x.player_id = p and x.tabs->k->>1 = load;
    return '{"ok": true}';
  end if;
  h := case when head ~ '^[a-z0-9_-]{1,24}$' then head end; n := game.clean_nick(nick);
  if k is not null then stamp := jsonb_build_object(k, jsonb_build_array(floor(extract(epoch from now())), load)); end if;
  if s.seen_at is null or s.seen_at < now() - interval '20 seconds' or s.state <> now_st or s.head is distinct from h or s.nick is distinct from n
     or (k is not null and (s.tabs->k->>1 is distinct from load or (s.tabs->k->>0)::bigint < extract(epoch from now()) - 20)) then
    update game.social x set seen_at = now(), state = now_st, head = h, nick = n, tabs = game.live_tabs(x.tabs) || stamp where x.player_id = p;
  end if;

  select count(*), count(*) filter (where game.friend_state(o) in ('on', 'game')), md5(coalesce(string_agg(f.friend_id || f.status || coalesce(o.nick, '') || coalesce(r.n, 0), ',' order by f.friend_id), ''))
    into friends, online, sig
    from game.friends f left join game.social o on o.player_id = f.friend_id and f.status = 'accepted'
         left join lateral (select x.wins_a + x.wins_b + x.draws n from game.friend_pairs x where f.status = 'accepted' and x.a = least(p, f.friend_id) and x.b = greatest(p, f.friend_id)) r on true
   where f.player_id = p;
  select count(*), md5(sig || coalesce(string_agg(f.player_id::text, ',' order by f.player_id), '')) into req, sig
    from game.friends f where f.friend_id = p and f.status = 'pending' and not game.friend_muted(p, f.player_id);
  select jsonb_agg(game.friend_card(i.from_id) || jsonb_build_object('left', ceil(extract(epoch from i.expires_at - now()))) order by i.expires_at) into inv
    from game.friend_invites i where i.to_id = p and game.invite_open(i) and game.are_friends(p, i.from_id);
  select jsonb_build_object('id', x.code, 'room', i.room, 'st', case when i.status = 'open' and i.expires_at <= now() then 'gone' else i.status end, 'left', greatest(0, ceil(extract(epoch from i.expires_at - now())))) into own
    from game.friend_invites i join game.social x on x.player_id = i.to_id where i.from_id = p and (k is null or i.tab is null or i.tab = k);

  poll := game.cfg('friends_poll');
  res := jsonb_strip_nulls(jsonb_build_object('sig', left(sig, 8), 'on', online, 'req', req, 'inv', inv, 'out', own,
    'next', poll->case when st = 'hidden' then 'hidden' when st = 'game' then 'game' when own->>'st' = 'open' then 'busy' when online > 0 then 'near' when friends + req > 0 then 'far' else 'alone' end));
  if not coalesce(list, false) then return res; end if;
  return res || jsonb_build_object(
    'me', jsonb_build_object('id', s.code, 'visible', s.visible),
    'friends', coalesce((select jsonb_agg(jsonb_strip_nulls(game.friend_card(f.friend_id) || jsonb_build_object('st', game.friend_state(o), 'rec', game.friend_record(p, f.friend_id))) order by f.created_at)
                 from game.friends f join game.social o on o.player_id = f.friend_id where f.player_id = p and f.status = 'accepted'), '[]'),
    'in', coalesce((select jsonb_agg(jsonb_strip_nulls(game.friend_card(x.player_id)) order by x.created_at desc) from
                 (select f.player_id, f.created_at from game.friends f where f.friend_id = p and f.status = 'pending' and not game.friend_muted(p, f.player_id) order by f.created_at desc limit 20) x), '[]'),
    'asked', coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', o.code, 'name', f.label)) order by f.created_at desc)
                 from game.friends f join game.social o on o.player_id = f.friend_id where f.player_id = p and f.status = 'pending'), '[]'),
    'blocked', coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', o.code, 'name', m.label)) order by m.label)
                 from game.friend_mutes m join game.social o on o.player_id = m.other_id where m.player_id = p and m.blocked), '[]'));
end $$;

-- ---------- Bilanz ----------
-- key: Kennung des Spiels, die der Gastgeber beim Anpfiff vergibt (beide haben sie). Gleiche Meldung noch einmal ändert nichts
create or replace function api.friend_result(friend text, key text, mine integer, theirs integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p uuid := game.me(); f uuid := game.friend_by_code(friend); x uuid; y uuid; gx integer; gy integer; r game.friend_reports; res text := 'waiting';
begin
  perform game.limit_rate(p, 'friend_result', 40, interval '10 minutes');
  if f is null or f = p then perform game.fail('unknown_player'); end if;
  if key is null or key !~ '^[a-z0-9]{8,24}$' then perform game.fail('bad_request_key'); end if;
  if mine is null or theirs is null or mine not between 0 and 99 or theirs not between 0 and 99 then perform game.fail('implausible', 'score'); end if;
  if exists (select 1 from game.friend_mutes where blocked and ((player_id = p and other_id = f) or (player_id = f and other_id = p))) then return '{"status": "waiting"}'; end if;
  x := least(p, f); y := greatest(p, f);
  gx := case when p = x then mine else theirs end; gy := case when p = x then theirs else mine end;
  perform game.lock_friends(p, f);
  delete from game.friend_reports where ctid in (select ctid from game.friend_reports where created_at < now() - interval '1 day' limit 200 for update skip locked);
  select * into r from game.friend_reports t where t.a = x and t.b = y and t.key = friend_result.key;
  if r.key is null then
    insert into game.friend_reports (a, b, key, by_a, goals_a, goals_b) values (x, y, friend_result.key, p = x, gx, gy);
  elsif r.status <> 'waiting' then res := r.status;
  elsif r.by_a is distinct from (p = x) then
    res := case when r.goals_a = gx and r.goals_b = gy then 'counted' else 'void' end;
    update game.friend_reports t set status = res where t.a = x and t.b = y and t.key = friend_result.key;
    if res = 'counted' then
      insert into game.friend_pairs as t (a, b, wins_a, wins_b, draws, last)
      values (x, y, (gx > gy)::integer, (gy > gx)::integer, (gx = gy)::integer, jsonb_build_array(jsonb_build_array(gx, gy)))
      on conflict (a, b) do update set wins_a = t.wins_a + excluded.wins_a, wins_b = t.wins_b + excluded.wins_b, draws = t.draws + excluded.draws,
        last = (select jsonb_agg(e.v order by e.n) from jsonb_array_elements(excluded.last || t.last) with ordinality e(v, n) where e.n <= 5);
    end if;
  end if;
  return jsonb_build_object('status', res) || case when game.are_friends(p, f) then jsonb_build_object('rec', game.friend_record(p, f)) else '{}' end;
end $$;

-- ---------- Rechte ----------
revoke execute on all functions in schema api, game from public;
revoke all on function game.social_of(uuid), game.friend_by_code(text), game.clean_nick(text), game.friend_card(uuid), game.friend_state(game.social), game.are_friends(uuid, uuid),
  game.friend_muted(uuid, uuid), game.lock_friends(uuid, uuid), game.friend_record(uuid, uuid), game.befriend(uuid, uuid), game.friend_ask(uuid, uuid, text),
  game.live_tabs(jsonb), game.tab_id(text), game.invite_open(game.friend_invites) from public, anon, authenticated;
revoke all on function api.friend_ask(text, text), api.friend_request(text), api.friends(), api.friend_drop(text, text), api.friend_link(), api.friend_link_use(text, boolean), api.friend_visible(boolean),
  api.friend_invite(text, text, text), api.friend_answer(text, boolean), api.friend_invite_end(text), api.friend_sync(text, text, text, boolean, text), api.friend_result(text, text, integer, integer) from public, anon;
grant execute on function api.friend_ask(text, text), api.friend_request(text), api.friends(), api.friend_drop(text, text), api.friend_link(), api.friend_link_use(text, boolean), api.friend_visible(boolean),
  api.friend_invite(text, text, text), api.friend_answer(text, boolean), api.friend_invite_end(text), api.friend_sync(text, text, text, boolean, text), api.friend_result(text, text, integer, integer) to authenticated;

-- ---------- Bestand ----------
-- Freundschaften und Anfragen von vorher: beide Seiten brauchen eine Kennung, sonst fehlen sie in den Listen
do $$ begin perform game.social_of(x.id) from (select player_id as id from game.friends union select friend_id from game.friends) x; end $$;
