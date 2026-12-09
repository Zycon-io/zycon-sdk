#!/usr/bin/env bash
# Run the unit tests on every Python the SDK promises (3.8 → newest), each
# in its own clean official container: proves "3.8+" instead of claiming it.
#   tools/test-versions.sh            # all versions
#   tools/test-versions.sh 3.8 3.13   # only these
set -euo pipefail
# The whole repo is mounted (not only python/): the generated-areas test
# needs tools/, spec/ and the generated TypeScript next to the package.
cd "$(dirname "$0")/../.."
versions=("$@")
[ ${#versions[@]} -eq 0 ] && versions=(3.8 3.9 3.10 3.11 3.12 3.13)
fail=0
for v in "${versions[@]}"; do
  out=$(docker run --rm -v "$PWD:/sdk:ro" "python:${v}-slim" sh -c '
    mkdir -p /tmp/s/javascript && cp -r /sdk/python /sdk/tools /sdk/spec /sdk/docs /tmp/s/ && cp -r /sdk/javascript/src /tmp/s/javascript/ && cd /tmp/s/python && rm -rf .venv
    pip install -q --disable-pip-version-check -e ".[test]" >/dev/null 2>&1
    exec pytest -q -p no:cacheprovider' 2>&1 | tail -1) || fail=1
  echo "python ${v}: ${out}"
done
exit $fail
