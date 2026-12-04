#!/usr/bin/env bash
set -euo pipefail

here=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
target="${1:?usage: prepare-paseo.sh NEW_DIRECTORY}"
base=$(<"$here/paseo-base")
# Refuse to overwrite an existing tree. A failed preparation must be discarded.
mkdir -- "$target"
git -C "$here/../.." archive "$base" | tar -xf - -C "$target"
bash "$here/apply-patches.sh" paseo "$target"
