-- Nächste Saison sofort anlegen, auch wenn noch keine fällig ist (SQL-Editor oder psql), z. B. um weiter vorzuplanen.
-- Sonst nicht nötig: der Auftrag kopfball-season legt sie 7 Tage vor dem Ende der letzten selbst an. Inhalt: game.new_season.
select game.new_season();
