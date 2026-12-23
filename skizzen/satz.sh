#!/bin/bash
# Bildersatz für die Kritik, im Worktree starten: bash …/skizzen/satz.sh <id>   Bilder: /home/user/tore-b-skizzen/skizzen/<id>/satz/
h=/home/user/tore-b-skizzen/skizzen; o=$h/$1/satz; mkdir -p "$o"; rm -f "$o"/*.jpg
b() { node $h/bild.mjs "$@"; }
b $1 $o/1-gross.jpg --zeiten 0.1,0.25,0.4,0.5,0.6,0.7,0.8,0.9,1.0,1.1,1.2,1.3,1.4,1.5,1.58 &
b $1 $o/2-handy-links.jpg --gross 844x390 --seite 1 --koepfe tank,yuki --pos 900,250 --arena strand &
b $1 $o/3-nah-am-tor.jpg --koepfe kaiser,flummi --pos 260,130 --zeiten 0.4,0.6,0.8,1.0,1.2,1.4 &
wait
b $1 $o/4-niedrig-568.jpg --gross 568x320 --niedrig --koepfe tina,phantom --pos 1300,1000 --zeiten 0.4,0.6,0.8,1.0,1.2,1.4 &
b $1 $o/5-ruhig.jpg --ruhig --koepfe max,bolt --zeiten 0.3,0.8,1.4 &
b $1 $o/6-pointe-gross.jpg --gross 844x390 --koepfe rocco,magnus --zeiten 0.95,1.2 --spalten 1 --breite 1200 &
wait
