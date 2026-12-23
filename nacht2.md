# Nacht 2: gemeinsame Regeln (gehen bei Widerspruch regeln.md und sauber.md vor)

**Ziel:** Die in der letzten Nacht gebauten Inhalte sauber ins Spiel bringen, damit sie mit Version 1.1.0 erscheinen können. Der Owner wählt morgens nach Bildern aus, was freigeschaltet wird.

**Grundlage:** Branch `claude/inhalte-stand` (1.1.0 samt Baukasten und 24 Toranimationen auf Vorrat, alle Unit-Tests grün). Anleitung: `docs/inhalte.md`. Die Quell-Branches setzen teils auf älteren Ständen auf: nur die Inhalte übernehmen, nie ältere App-Dateien über neuere legen. Zu jedem Quell-Branch gibt es oft `claude/sicherung-…` mit neuerem Zwischenstand; vergleichen und das Bessere nehmen.

**Sicherung zuerst:** `git show <Auftrags-Commit>:sichern.sh > /tmp/sichern.sh && setsid nohup bash /tmp/sichern.sh <laufname> "$PWD" > /tmp/sicherung.log 2>&1 &`, nach einer Minute das Protokoll prüfen. Worktrees der Unteragenten mit `git worktree add` anlegen.

**Limit:** Letzte Nacht brach das Nutzungslimit mehrere Läufe mitten in der Arbeit ab. Darum:
- Höchstens fünf Unteragenten gleichzeitig. Reihenfolge einhalten, Fertiges vor Neuem.
- Stück für Stück: einen Inhalt übernehmen, prüfen, committen, auf den Zielbranch hochladen, dann der nächste. Der Zielbranch ist jederzeit grün und benutzbar.
- Früh `STAND.md` auf dem Bilder-Branch anlegen und nach jedem Inhalt aktualisieren: übernommen, draußen (mit Grund), offen.

**Je Inhalt:** Umsetzer, danach ein frischer Prüfer (Einbau, Gleichlauf, Rückfälle, Leistung, Texte in sechs Sprachen, 568x320, „Weniger Bewegung“) und ein Bild-Kritiker, der nur Bilder sieht. Grobes beheben, höchstens zwei Runden. Was dann nicht überzeugt, bleibt draußen.

**Fest:** VERSION bleibt 18 (noch unveröffentlicht). Alles Neue bleibt auf Vorrat. Aussehen von Stadion, Strand, Dachterrasse, Jahrmarkt, Neon City, Eishalle, Vulkan, Tor- und Super-Moment ist abgenommen. Hauptmenü und Steuerung werden nicht umgebaut. Paketbranches und Ideenbuch aus sauber.md entfallen.

**Nie:** main anfassen, Pull Request, Veröffentlichung, Workflows ändern, fremde Branches umschreiben oder löschen, verbundene Dienste (Mail, Datenbank, Ablage) nutzen. Das Repo ist öffentlich: keine Schwachstellen, internen Zahlen oder Geschäftsideen in Code, Commits, Branches oder Bildern; so etwas nur in den letzten Text.

**Abschluss:** letzter Commit auf dem Zielbranch beginnt mit „fertig:“. Letzter Text höchstens 40 Zeilen: übernommen, draußen und warum, Testzahlen, Ungeprüftes. Niemand beantwortet Rückfragen.
