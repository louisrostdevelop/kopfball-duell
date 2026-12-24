-- Freunde (20261227120000_friends.sql): Kennung statt Name, Verschwiegenheit gegenüber Fremden, Einladung, Bilanz
begin;
create function pg_temp.player() returns uuid language plpgsql as $$
declare u uuid;
begin insert into auth.users (id, is_anonymous) values (gen_random_uuid(), true) returning id into u; return u; end $$;
create function pg_temp.asp(u uuid) returns void language plpgsql as $$
begin perform set_config('request.jwt.claim.sub', u::text, true); end $$;
-- Aufruf als dieser Spieler mit seinen echten Rechten
create function pg_temp.act(u uuid, fn text) returns jsonb language plpgsql as $$
declare r jsonb;
begin
  perform pg_temp.asp(u); set local role authenticated;
  begin execute 'select api.' || fn into r; exception when others then r := jsonb_build_object('error', sqlerrm); end;
  reset role; return r;
end $$;
create function pg_temp.sync(u uuid, st text default 'menu') returns jsonb language sql as $$ select pg_temp.act(u, format('friend_sync(%L, ''kalle'', %L, true)', st, (select nick from game.social where player_id = u))) $$;
create function pg_temp.tab(u uuid, tab text, st text default 'menu') returns jsonb language sql as $$ select pg_temp.act(u, format('friend_sync(%L, ''kalle'', %L, true, %L)', st, (select nick from game.social where player_id = u), tab)) $$;
create function pg_temp.code(u uuid) returns text language sql as $$ select code from game.social where player_id = u $$;
do $g$ begin execute format('grant execute on all functions in schema %I to public', pg_my_temp_schema()::regnamespace); end $g$;

do $$
declare a uuid := pg_temp.player(); b uuid := pg_temp.player(); c uuid := pg_temp.player(); d uuid := pg_temp.player(); r jsonb; ca text; cb text; cc text; i integer; lk text; x uuid; y uuid;
begin
  -- Gäste ohne Namen: Name aus dem Spiel, gefiltert
  perform pg_temp.act(a, 'friend_sync(''menu'', ''kalle'', ''Tim <b>'')');
  perform pg_temp.act(b, 'friend_sync(''menu'', ''yuki'', ''Оля'')'); perform pg_temp.sync(c); perform pg_temp.sync(d);
  ca := pg_temp.code(a); cb := pg_temp.code(b); cc := pg_temp.code(c);
  assert (select nick from game.social where player_id = a) = 'Tim b', 'Name gefiltert';
  assert (select nick from game.social where player_id = b) = 'Оля', 'kyrillisch bleibt';
  assert pg_temp.sync(a)->'me'->>'id' = ca, 'eigene Kennung';
  assert not (pg_temp.sync(a)::text like '%' || a::text || '%'), 'keine Konto-ID';

  -- Anfragen: der andere sieht sie, der Anfragende erfährt nichts
  assert pg_temp.act(a, format('friend_ask(%L, ''Olja'')', cb)) = '{"status": "pending"}';
  r := pg_temp.sync(a);
  assert r->'friends' = '[]' and r->'asked' = jsonb_build_array(jsonb_build_object('id', cb, 'name', 'Olja')), 'nur der selbst bekannte Name: ' || r::text;
  r := pg_temp.sync(b);
  assert (r->>'req')::int = 1 and r->'in'->0->>'id' = ca and r->'in'->0->>'name' = 'Tim b', 'Anfrage sichtbar: ' || r::text;
  assert not (r->'in'->0 ? 'st'), 'Status erst unter Freunden';
  assert pg_temp.act(a, format('friend_invite(%L, ''abcd'')', cb))->>'error' = 'not_friends', 'Einladen nur Freunde';
  assert pg_temp.act(b, format('friend_ask(%L)', ca)) = '{"status": "accepted"}', 'beide getippt: Freunde';
  assert pg_temp.act(b, format('friend_ask(%L)', ca)) = '{"status": "accepted"}', 'nochmal ändert nichts';
  assert (select count(*) from game.friends where a in (player_id, friend_id)) = 2;
  assert pg_temp.act(a, format('friend_ask(%L)', ca))->>'error' = 'unknown_player' and pg_temp.act(a, 'friend_ask(''gibtsnicht'')')->>'error' = 'unknown_player';

  -- Online, im Spiel, verdeckt, weg
  assert pg_temp.sync(a)->'friends'->0->>'st' = 'on' and (pg_temp.sync(a)->>'on')::int = 1;
  perform pg_temp.sync(b, 'game'); assert pg_temp.sync(a)->'friends'->0->>'st' = 'game';
  perform pg_temp.sync(b, 'hidden'); assert pg_temp.sync(a)->'friends'->0->>'st' = 'on';
  perform pg_temp.tab(b, 'btab0001-aaaa'); perform pg_temp.tab(b, 'btab0001-aaaa', 'off'); assert pg_temp.sync(a)->'friends'->0->>'st' = 'today';
  assert (pg_temp.sync(a)->>'next')::int = 30 and (pg_temp.sync(c)->>'next')::int = 120, 'ohne jemanden online seltener';
  perform pg_temp.sync(b); update game.social set seen_at = now() - interval '3 days' where player_id = b;
  assert pg_temp.sync(a)->'friends'->0->>'st' = 'week', 'Lebenszeichen abgelaufen';
  -- Status verborgen: weder Punkt noch „zuletzt da“, auch nicht über die alte Funktion
  perform pg_temp.act(b, 'friend_visible(false)'); perform pg_temp.sync(b);
  r := pg_temp.sync(a); assert not (r->'friends'->0 ? 'st') and (r->>'on')::int = 0, 'verborgen: ' || r::text;
  update game.players set name = 'Olja' where id = b;
  assert pg_temp.act(a, 'friends()')->'friends'->0->'lastSeen' = 'null', 'alte Liste verrät es auch nicht';
  r := pg_temp.act(a, format('friend_invite(%L, ''abcd'')', cb)); assert r->>'status' = 'sent' and r->'st' = 'null', 'Einladen geht, ohne den Status zu verraten';
  perform pg_temp.act(b, 'friend_visible(true)');

  -- Einladung: nur der Eingeladene, Raum erst beim Annehmen
  r := pg_temp.sync(b); assert r->'inv'->0->>'id' = ca and not (r::text like '%abcd%'), 'Raum steht nicht in der Einladung';
  assert pg_temp.act(c, format('friend_answer(%L, true)', ca))->>'error' = 'invite_gone', 'fremde Einladung';
  assert pg_temp.act(b, format('friend_answer(%L, false)', ca)) = '{"ok": true}';
  assert pg_temp.sync(a)->'out'->>'st' = 'later' and not (pg_temp.sync(b) ? 'inv');
  perform pg_temp.act(a, format('friend_invite(%L, ''abce'')', cb));
  assert pg_temp.sync(a)->'out'->>'st' = 'open' and (pg_temp.sync(a)->>'next')::int = 5;
  assert pg_temp.act(b, format('friend_answer(%L, true)', ca)) = '{"room": "abce"}';
  assert pg_temp.sync(a)->'out'->>'st' = 'accepted';
  assert pg_temp.act(b, format('friend_answer(%L, true)', ca))->>'error' = 'invite_gone', 'nur einmal';
  -- abgelaufen
  perform pg_temp.act(a, format('friend_invite(%L, ''abcf'')', cb)); update game.friend_invites set expires_at = now() - interval '1 s' where from_id = a;
  assert pg_temp.sync(a)->'out'->>'st' = 'gone' and not (pg_temp.sync(b) ? 'inv');
  assert pg_temp.act(b, format('friend_answer(%L, true)', ca))->>'error' = 'invite_gone';
  -- im Spiel länger gültig; beide laden sich gegenseitig ein: der Zweite kommt in den Raum des Ersten
  perform pg_temp.sync(b, 'game');
  assert (pg_temp.act(a, format('friend_invite(%L, ''abcg'')', cb))->>'left')::int = 300;
  assert pg_temp.act(b, format('friend_invite(%L, ''wxyz'')', ca)) = '{"room": "abcg", "status": "join"}';
  assert pg_temp.act(a, 'friend_invite_end()') = '{"ok": true}' and not (pg_temp.sync(a) ? 'out');
  -- wer annimmt, beendet die eigene Einladung; doch verhindert (yes = false): der Einladende erfährt es
  insert into game.friends (player_id, friend_id, status) values (b, d, 'accepted'), (d, b, 'accepted');
  perform pg_temp.act(b, format('friend_invite(%L, ''bbbb'')', pg_temp.code(d))); assert pg_temp.sync(d) ? 'inv';
  perform pg_temp.act(a, format('friend_invite(%L, ''abcg'')', cb));
  assert pg_temp.act(b, format('friend_answer(%L, true)', ca)) = '{"room": "abcg"}';
  assert not (pg_temp.sync(d) ? 'inv') and not (pg_temp.sync(b) ? 'out'), 'eigene Einladung beendet';
  assert pg_temp.act(b, format('friend_answer(%L, false)', ca)) = '{"ok": true}' and pg_temp.sync(a)->'out'->>'st' = 'later';
  delete from game.friends where d in (player_id, friend_id);

  -- Zwei Tabs: Schließen des einen löscht weder Online-Status noch die Einladung des anderen
  perform pg_temp.tab(a, 'atab0001-aaaa'); perform pg_temp.tab(a, 'atab0002-aaaa');
  delete from game.rate_limits where player_id = a;
  perform pg_temp.act(a, format('friend_invite(%L, ''tab1'', ''atab0001-aaaa'')', cb));
  assert pg_temp.tab(a, 'atab0001-aaaa')->'out'->>'room' = 'tab1' and not (pg_temp.tab(a, 'atab0002-aaaa') ? 'out'), 'gehört dem Tab mit dem Raum';
  perform pg_temp.act(a, 'friend_invite_end(''atab0002-aaaa'')'); perform pg_temp.tab(a, 'atab0002-aaaa', 'off');
  r := pg_temp.sync(b); assert r->'friends'->0->>'st' = 'on' and r->'inv'->0->>'id' = ca, 'zweiter Tab zu: ' || r::text;
  -- neu geladen: die Abmeldung der alten Seite kommt vor oder nach dem ersten Lebenszeichen der neuen an
  perform pg_temp.tab(a, 'atab0001-aaaa', 'off');
  r := pg_temp.sync(b); assert r->'friends'->0->>'st' = 'today' and not (r ? 'inv'), 'Seite zu: weg und nicht einladend';
  assert pg_temp.act(b, format('friend_answer(%L, true)', ca))->>'error' = 'invite_gone', 'Raum ist zu';
  perform pg_temp.tab(a, 'atab0001-bbbb'); perform pg_temp.tab(a, 'atab0001-aaaa', 'off');
  r := pg_temp.sync(b); assert r->'friends'->0->>'st' = 'on' and r->'inv'->0->>'id' = ca, 'wieder da, alte Abmeldung zählt nicht: ' || r::text;
  perform pg_temp.act(a, 'friend_invite_end(''atab0001-bbbb'')'); assert not (pg_temp.sync(b) ? 'inv');
  -- abgestürzter Tab hält nicht online
  update game.social set tabs = '{"atab0009": [1, "aaaa"]}' where player_id = a; perform pg_temp.tab(a, 'atab0001-cccc');
  assert (select tabs - 'atab0001' from game.social where player_id = a) = '{}', 'alte Tabs aufgeräumt';
  assert pg_temp.act(a, format('friend_invite(%L, ''AB<x'')', cb))->>'error' = 'bad_room';
  for i in 1..8 loop r := pg_temp.act(a, format('friend_invite(%L, ''abch'')', cb)); end loop;
  assert r->>'error' = 'rate_limited', 'Mengen je Freund begrenzt: ' || r::text;

  -- Bilanz: nur, wenn beide dasselbe melden
  r := pg_temp.act(a, format('friend_result(%L, ''spiel00001'', 3, 1)', cb)); assert r = '{"rec": null, "status": "waiting"}', r::text;
  assert pg_temp.act(a, format('friend_result(%L, ''spiel00001'', 3, 1)', cb))->>'status' = 'waiting', 'eine Seite allein zählt nie';
  r := pg_temp.act(b, format('friend_result(%L, ''spiel00001'', 1, 3)', ca)); assert r->>'status' = 'counted' and r->'rec' = '{"w": 0, "l": 1, "d": 0, "last": [[1, 3]]}', r::text;
  assert pg_temp.act(b, format('friend_result(%L, ''spiel00001'', 1, 3)', ca))->>'status' = 'counted', 'nochmal gemeldet';
  assert pg_temp.sync(a)->'friends'->0->'rec' = '{"w": 1, "l": 0, "d": 0, "last": [[3, 1]]}', 'nur einmal gezählt';
  perform pg_temp.act(a, format('friend_result(%L, ''spiel00002'', 5, 0)', cb));
  assert pg_temp.act(b, format('friend_result(%L, ''spiel00002'', 5, 0)', ca))->>'status' = 'void', 'beide wollen gewonnen haben';
  for i in 3..8 loop
    perform pg_temp.act(b, format('friend_result(%L, ''spiel0000%s'', %s, 2)', ca, i, i)); r := pg_temp.act(a, format('friend_result(%L, ''spiel0000%s'', 2, %s)', cb, i, i));
  end loop;
  assert r->'rec' = '{"w": 1, "l": 6, "d": 0, "last": [[2, 8], [2, 7], [2, 6], [2, 5], [2, 4]]}', 'letzte fünf: ' || r::text;
  -- mit Fremden gezählt, aber unsichtbar; nach dem Merken da
  perform pg_temp.act(a, format('friend_result(%L, ''spiel00001'', 1, 1)', cc));
  assert pg_temp.act(c, format('friend_result(%L, ''spiel00001'', 1, 1)', ca)) = '{"status": "counted"}', 'Fremde sehen keine Bilanz';
  assert pg_temp.act(a, format('friend_result(%L, ''kurz'', 1, 1)', cb))->>'error' = 'bad_request_key';
  assert pg_temp.act(a, format('friend_result(%L, ''spiel00077'', 100, 1)', cb))->>'error' = 'implausible';

  -- Ablehnen: der Anfragende merkt nichts, auch nicht beim zweiten Mal; fragt der andere selbst, sind sie Freunde
  perform pg_temp.act(c, format('friend_ask(%L, ''Tim'')', ca));
  perform pg_temp.act(a, format('friend_drop(%L, ''decline'')', cc));
  assert (pg_temp.sync(a)->>'req')::int = 0 and pg_temp.sync(a)->'in' = '[]', 'abgelehnt: weg';
  assert jsonb_array_length(pg_temp.sync(c)->'asked') = 1 and pg_temp.act(c, format('friend_ask(%L)', ca)) = '{"status": "pending"}', 'bleibt für den anderen offen';
  assert (pg_temp.sync(a)->>'req')::int = 0;
  assert pg_temp.act(a, format('friend_ask(%L)', cc)) = '{"status": "accepted"}';
  assert pg_temp.sync(a)->'friends'->1->'rec'->>'d' = '1', 'Bilanz von vorher zählt';
  -- Blockieren: Freundschaft und Einladung weg, Anfragen, Link und Bilanz laufen ins Leere, Antwort unverändert
  lk := pg_temp.act(a, 'friend_link()')->>'link';
  perform pg_temp.act(a, format('friend_drop(%L, ''block'')', cc));
  assert jsonb_array_length(pg_temp.sync(a)->'blocked') = 1 and jsonb_array_length(pg_temp.sync(c)->'friends') = 0;
  assert pg_temp.act(c, format('friend_ask(%L)', ca)) = '{"status": "pending"}' and (pg_temp.sync(a)->>'req')::int = 0;
  assert pg_temp.act(c, format('friend_link_use(%L, true)', lk))->>'error' = 'link_expired';
  perform pg_temp.act(a, format('friend_drop(%L, ''decline'')', cc)); assert (select blocked from game.friend_mutes where player_id = a and other_id = c), 'Ablehnen hebt Blockieren nicht auf';
  assert pg_temp.act(c, format('friend_result(%L, ''spiel00099'', 1, 0)', ca)) = '{"status": "waiting"}' and not exists (select 1 from game.friend_reports where key = 'spiel00099');
  perform pg_temp.act(a, format('friend_drop(%L, ''unblock'')', cc)); assert (pg_temp.sync(a)->>'req')::int = 1, 'freigegeben: Anfrage wieder da';
  assert pg_temp.act(a, 'friend_link()')->>'link' <> lk and pg_temp.act(d, format('friend_link_use(%L, true)', lk))->>'error' = 'link_expired', 'Blockieren macht den Link für alle ungültig';
  lk := pg_temp.act(a, 'friend_link()')->>'link';
  -- über den Namen gilt dasselbe
  perform pg_temp.act(b, format('friend_drop(%L, ''block'')', cc));
  assert pg_temp.act(c, 'friend_request(''olja'')') = '{"status": "pending"}' and (pg_temp.sync(b)->>'req')::int = 0;

  -- Link: ansehen, bestätigen, eigener, höchstens 20
  r := pg_temp.act(d, format('friend_link_use(%L)', lk)); assert r->>'status' = 'open' and r->'friend'->>'name' is not null and not game.are_friends(a, d), 'nur angesehen';
  assert pg_temp.act(d, format('friend_link_use(%L, true)', lk))->>'status' = 'accepted'; assert game.are_friends(a, d) and game.are_friends(d, a);
  assert pg_temp.act(a, format('friend_link_use(%L, true)', lk)) = '{"status": "own"}';
  assert pg_temp.act(a, 'friend_link()')->>'link' = lk, 'bleibt gleich, solange er gilt';
  update game.social set link_uses = 20 where player_id = a;
  assert pg_temp.act(b, format('friend_link_use(%L, true)', lk))->>'status' = 'accepted', 'schon Freunde';
  x := pg_temp.player(); assert pg_temp.act(x, format('friend_link_use(%L)', lk))->>'error' = 'link_expired', 'verbraucht';
  assert pg_temp.act(a, 'friend_link()')->>'link' <> lk, 'neuer Link';

  -- Raten ist begrenzt: Fehlversuche zählen
  y := pg_temp.player(); perform pg_temp.sync(y);
  for i in 1..41 loop r := pg_temp.act(y, 'friend_ask(''gibtsnicht'')'); end loop; assert r->>'error' = 'rate_limited', 'Kennung: ' || r::text;
  for i in 1..21 loop r := pg_temp.act(y, 'friend_request(''gibtsnicht'')'); end loop; assert r->>'error' = 'rate_limited', 'Name: ' || r::text;
  for i in 1..31 loop r := pg_temp.act(y, 'friend_link_use(''gibtsnicht'')'); end loop; assert r->>'error' = 'rate_limited', 'Link: ' || r::text;

  -- Entfernen, Obergrenze
  perform pg_temp.act(a, format('friend_drop(%L, ''remove'')', cb)); assert not game.are_friends(b, a) and not game.are_friends(a, b);
  for i in 1..200 loop y := pg_temp.player(); insert into game.friends (player_id, friend_id, status) values (x, y, 'accepted'); end loop;
  assert pg_temp.act(x, format('friend_ask(%L)', cb))->>'error' = 'too_many_friends';
  -- Konto löschen nimmt alles mit
  delete from auth.users where id = a;
  assert not exists (select 1 from game.friend_pairs) and not exists (select 1 from game.social where player_id = a);
  assert has_function_privilege('authenticated', 'api.friend_sync(text, text, text, boolean, text)', 'execute') and not has_function_privilege('anon', 'api.friend_sync(text, text, text, boolean, text)', 'execute');
end $$;
rollback;
