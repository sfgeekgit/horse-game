#!/bin/sh
# Rebuild the clean `main` branch from the detailed `work` branch: three or four commits per
# calendar day of work, each dated when that work was done. `work` keeps every checkpoint and
# stays local; only `main` is meant to be pushed.
#
#   tools/squash-main.sh            (safe to re-run: it rebuilds main from scratch)
#
# Milestones are picked per day: the last commit before each cut-off time, plus the last commit
# of the day. Run it while on the `work` branch.
set -e
cd "$(dirname "$0")/.."
[ "$(git rev-parse --abbrev-ref HEAD)" = "work" ] || { echo "switch to the work branch first: git checkout work"; exit 1; }
TRAILER="Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_0116zcqmQC9dm1bkq6CcwzxK"
cuts_for() {
  case "$1" in
    2026-12-08) echo "22:00 23:00" ;;        # an evening's work: research and hosting, the first horse, the rest
    *) echo "09:00 15:00 21:00" ;;           # at most four commits on any other day
  esac
}
# The repo on GitHub began with one commit (the licence). Everything is stacked on top of it.
BASE=$(git rev-list --max-parents=0 work)
parent="$BASE"; lastpick="$BASE"
for day in $(git log "$BASE..work" --reverse --format=%ad --date=format:%Y-%m-%d | uniq); do
  picks=""
  for cut in $(cuts_for "$day"); do
    c=$(git log "$BASE..work" --format='%H %ad' --date=format:'%Y-%m-%d %H:%M' | awk -v d="$day" -v t="$cut" '$2==d && $3<t {print $1; exit}')
    [ -n "$c" ] && picks="$picks $c"
  done
  last=$(git log "$BASE..work" --format='%H %ad' --date=format:'%Y-%m-%d' | awk -v d="$day" '$2==d {print $1; exit}')
  picks="$picks $last"
  prev=""
  for c in $picks; do
    [ "$c" = "$prev" ] && continue
    prev="$c"
    tree=$(git rev-parse "$c^{tree}")
    when=$(git log -1 --format=%aI "$c")
    if [ -n "$lastpick" ]; then range="$lastpick..$c"; else range="$c"; fi
    n=$(git rev-list --count $range)
    subject=$(git log -1 --format=%s "$c")
    body=$(git log --reverse --format='- %s' $range | head -40)
    msg=$(printf '%s\n\nSquashed from %s working commits:\n%s\n\n%s\n' "$subject" "$n" "$body" "$TRAILER")
    if [ -n "$parent" ]; then
      parent=$(GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit-tree "$tree" -p "$parent" -m "$msg")
    else
      parent=$(GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit-tree "$tree" -m "$msg")
    fi
    lastpick="$c"
  done
done
git branch -f main "$parent"
echo "main rebuilt:"
git log main --format='  %ad  %s' --date=format:'%Y-%m-%d %H:%M'
echo "commits per day on main:"
git log main --format=%ad --date=format:%Y-%m-%d | sort | uniq -c
