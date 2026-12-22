-- =====================================================================================
-- Ranked-Pause wegen strittiger Meldungen nur bei mindestens 3 verschiedenen Gegnern. Bisher reichten drei Spiele gegen
-- denselben Lügner, und auch der Ehrliche war 12 h gesperrt.
-- =====================================================================================

-- Wie 20261223120000_both_gone.sql, dazu die verschiedenen Gegner bei strittigen Spielen
create or replace function game.ranked_pause(p uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  with g as (
    select x.created_at, x.mode, x.p2 as opp, game.match_strike(x, 1) as why from game.matches x where x.p1 = p and x.created_at > now() - interval '24 hours'
    union all
    select x.created_at, x.mode, x.p1, game.match_strike(x, 2) from game.matches x where x.p2 = p and x.created_at > now() - interval '24 hours')
  select coalesce(count(*) filter (where why = 'dispute') >= game.cfg_int('dispute_limit')
                  and count(distinct opp) filter (where why = 'dispute') >= 3
                  and max(created_at) filter (where why = 'dispute') > now() - make_interval(hours => game.cfg_int('dispute_cooldown_hours')), false)
      or coalesce(count(*) filter (where why is not null and mode = 'ranked') >= 5
                  and count(distinct opp) filter (where why is not null and mode = 'ranked') >= 3
                  and max(created_at) filter (where why is not null and mode = 'ranked') > now() - make_interval(hours => game.cfg_int('dispute_cooldown_hours')), false)
    from g
$$;
