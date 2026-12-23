#!/bin/bash
# Sichert alle 10 Minuten den Zwischenstand jedes Worktrees nach claude/sicherung-<name>-<ordner>. Arbeitsordner, Index und
# Branches bleiben unberührt (eigener Index). Aufruf: bash sichern.sh <name> <repo> [einmal]
name=$1; repo=$2; cd "$repo" || exit 1
runde() {
  git worktree list --porcelain | sed -n 's/^worktree //p' | while read -r w; do
    [ -d "$w" ] || continue
    (
      cd "$w" || exit; g=$(git rev-parse --absolute-git-dir) || exit; idx="$g/sicherung.index"; cp "$g/index" "$idx" 2>/dev/null
      export GIT_INDEX_FILE="$idx"
      git add -u 2>/dev/null
      git ls-files -o --exclude-standard -z | while IFS= read -r -d '' f; do
        case "$f" in *.env|*.env.*|*.pem|*.key|*credentials*|*token*|*.log|node_modules/*) continue;; esac
        [ "$(stat -c %s "$f" 2>/dev/null || echo 99999999)" -le 8000000 ] && printf '%s\0' "$f"
      done | xargs -0 -r git add -- 2>/dev/null
      t=$(git write-tree) || exit; k=$(git rev-parse HEAD):$t; [ "$(cat "$g/sicherung.letzte" 2>/dev/null)" = "$k" ] && exit
      c=$(git -c user.name=Sicherung -c user.email=noreply@anthropic.com commit-tree "$t" -p HEAD -m "Sicherung: Zwischenstand") || exit
      b="claude/sicherung-$name-$(basename "$w" | tr -c 'A-Za-z0-9\n' '-')"
      git push -q -f origin "$c:refs/heads/$b" 2>/dev/null && { echo "$k" > "$g/sicherung.letzte"; echo "$(date -u +%H:%M) $b"; }
    )
  done
}
[ "$3" = einmal ] && { runde; exit; }
exec 9>"/tmp/sicherung-$name.lock"; flock -n 9 || exit 0
while :; do runde; sleep 600; done
