#!/bin/bash
# Ablieferung: Einzelbilder, Bildfolge und Video je Tor
cd /home/user/inhalt-tore-b; B=/home/user/tore-b-skizzen/skizzen; Z=$B/ablage; rm -rf $Z; mkdir -p $Z
tor() { # nr id name standzeit
  local d=$Z/$1-$2; mkdir -p $d; b() { nice -n 10 node $B/bild.mjs $2 "$@" >> $Z/log.txt; }
  local m=$2; b() { nice -n 10 node $B/bild.mjs $m "$@" >> $Z/log.txt; }
  b $d/pointe-1280x720.jpg --zeiten $4 --breite 1280 --spalten 1
  b $d/pointe-844x390.jpg --zeiten $4 --gross 844x390 --seite 1 --koepfe yuki,tank --breite 844 --spalten 1
  b $d/bildfolge.jpg --zeiten 0.2,0.35,0.5,0.65,0.8,0.95,1.1,1.25,1.4,1.5,1.55,1.58
  b x --video /tmp/v1-$1.mp4; b x --video /tmp/v2-$1.mp4 --seite 1 --koepfe rocco,oma
  nice -n 10 ffmpeg -y -loglevel error -i /tmp/v1-$1.mp4 -i /tmp/v2-$1.mp4 -filter_complex "[0:v]split[a][b];[b]setpts=3*PTS[c];[a][1:v][c]concat=n=3:v=1,format=yuv420p" -r 30 -crf 21 $d/video.mp4
}
export -f tor; export B Z
printf '%s\n' "01 hamster Hamster-Kraftwerk 0.95" "02 maulwurf Maulwurf 0.9" "03 popcorn Popcorn 1.05" "04 pinguine Pinguine 1.1" "05 oma Oma 0.95" "06 einkaufswagen Einkaufswagen 1.1" "07 klo Klo 1.1" "08 waschmaschine Waschmaschine 1.35" "09 kuh Kuh 0.95" "10 tauben Tauben 1.1" "11 torte Torte 0.85" "12 hungertor Hungertor 0.95" | xargs -P 2 -L 1 bash -c 'tor "$@"' _
