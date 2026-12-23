# Ablauf als Workflow (Vorgabe des Auftraggebers: use a workflow, ultracode, viele Agenten)
**Zuerst die Sicherung starten,** das Nutzungslimit kann jederzeit erreicht sein: `git show <dieser Commit>:sichern.sh > /tmp/sichern.sh && setsid nohup bash /tmp/sichern.sh <laufname> "$PWD" > /tmp/sicherung.log 2>&1 &`. Nach einer Minute im Protokoll nachsehen. Sie lädt alle 10 min jeden Worktree nach `claude/sicherung-<laufname>-…`. Worktrees der Unteragenten mit `git worktree add` aus diesem Repo anlegen, sonst sind sie nicht dabei. Nach jedem Neustart der Umgebung erneut starten. Zusätzlich selbst alle 15 min committen und hochladen.

Lade dann den Skill workflow-authoring und bilde den Ablauf mit dem Workflow-Werkzeug ab, viele Inhalte gleichzeitig, je Inhalt (oder kleiner Gruppe) eine Strecke mit eigenen, frischen Agenten:
1. drei Skizzen, die beste wählen
2. warten, bis der Baukasten steht, dann als Modul bauen, jeder Agent im eigenen Worktree
3. Bild-Kritik durch einen Agenten, der nur Bilder sieht
4. Technik-Review durch einen Agenten, der nicht gebaut hat (Einbau, Gleichlauf, Rückfälle, Leistung, Tests)
5. Funde beheben, beide Reviews wiederholen, bis nichts Grobes bleibt
6. blinder Spieler (Modell sonnet), danach letzte Korrektur
Am Ende zusammenführen, Vertrags-Tests, ganze Suite, ein Gesamt-Review. Was ein Review nicht besteht, kommt nicht in den Abschluss. Ohne Workflow-Werkzeug dieselbe Strecke mit Unteragenten.
Für das Ideenbuch sinngemäß ohne Baukasten: viele Ideen-Agenten mit verschiedenen Blickwinkeln, Ähnliches aussortieren, parallel zeichnen, Bild-Kritik, Schwaches neu, blinde Wahl, Sieger ausarbeiten. Fürs Zusammenführen (11): Mergen nacheinander selbst, Prüfungen und Reviews parallel als Workflow.
