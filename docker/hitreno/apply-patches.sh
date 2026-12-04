#!/usr/bin/env bash
set -euo pipefail

kind="${1:?usage: apply-patches.sh paseo|pi TARGET}"
target=$(cd -- "${2:?missing patch target}" && pwd -P)
here=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
case "$kind" in
  paseo|pi) ;;
  *) printf 'Unknown patch series: %s\n' "$kind" >&2; exit 1 ;;
esac
series="$here/patches/$kind"

# Patched trees are clean, disposable inputs, not Git worktrees. Do not let
# git apply discover a checkout enclosing a target under npm's install path.
export GIT_CEILING_DIRECTORIES="$(dirname -- "$target")"
while IFS= read -r patch || [[ -n "$patch" ]]; do
  case "$patch" in
    ''|'#'*) continue ;;
  esac
  if [[ ! "$patch" =~ ^[0-9]+-[a-zA-Z0-9_-]+\.patch$ || ! -s "$series/$patch" ]]; then
    printf 'Invalid or missing %s patch: %s\n' "$kind" "$patch" >&2
    exit 1
  fi
  printf 'Applying %s patch %s\n' "$kind" "$patch"
  if ! git -C "$target" apply --check "$series/$patch"; then
    printf 'Patch %s does not apply to %s. Update the patch or the base version.\n' "$patch" "$target" >&2
    exit 1
  fi
  git -C "$target" apply "$series/$patch"
done < "$series/series"
