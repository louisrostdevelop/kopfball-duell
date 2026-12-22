-- Ranked-Pause wegen strittiger Meldungen (20261223140000_dispute_opponents.sql): nur bei mindestens 3 verschiedenen Gegnern
begin;
do $$
declare honest uuid; liar uuid; x uuid; r1 jsonb := '{"score":[3,0],"duration":90}'; r2 jsonb := '{"score":[0,3],"duration":90}';
begin
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), false) returning id into honest;
  insert into auth.users (id, is_anonymous) values (gen_random_uuid(), false) returning id into liar;
  for i in 1..6 loop insert into game.matches (p1, p2, mode, status, report1, report2, p1_started_at, p2_started_at) values (honest, liar, 'ranked', 'disputed', r1, r2, now(), now()); end loop;
  assert not game.ranked_pause(honest), 'sechsmal derselbe Lügner: der Ehrliche bekommt keine Pause';
  -- der Lügner trifft weitere Gegner: ab dem dritten verschiedenen ist er dran, der Ehrliche weiter nicht
  for i in 1..2 loop
    assert not game.ranked_pause(liar), 'erst ' || i || ' Gegner';
    insert into auth.users (id, is_anonymous) values (gen_random_uuid(), false) returning id into x;
    insert into game.matches (p1, p2, mode, status, report1, report2, p1_started_at, p2_started_at) values (x, liar, 'ranked', 'void', r1, r2, now(), now());
  end loop;
  assert game.ranked_pause(liar), 'drei verschiedene Gegner: Pause';
  assert not game.ranked_pause(honest), 'Ehrlicher weiter ohne Pause';
end $$;
rollback;
