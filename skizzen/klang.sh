#!/bin/bash
# Lautstärke eines Tor-Klangs messen: klang.sh <worktree> <id> (Ziel -20 dB, Toleranz 1,5; laut in ton.js danach einstellen)
cd "$1" && sed "s/\"ufo\", \"m-kalle\"/\"ufo\", \"$2\", \"m-kalle\"/" tools/sound-lab/measure.mjs > tools/sound-lab/.mess-$2.mjs && node tools/sound-lab/.mess-$2.mjs gfx-$2 gfx-drache; rm -f tools/sound-lab/.mess-$2.mjs
