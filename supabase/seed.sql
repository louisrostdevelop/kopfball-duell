-- Nur für die lokale Entwicklung (supabase db reset): eine laufende Saison.
do $$ begin perform game.new_season(true); end $$;
