#!/bin/sh
set -eu
url="${BASE_URL:-http://127.0.0.1:8080}/api/save"
jar=$(mktemp)
trap 'rm -f "$jar"' EXIT
test "$(curl -fsS -c "$jar" "$url")" = null
put() {
 curl -sS -o /dev/null -w '%{http_code}' -b "$jar" -X PUT -H 'Content-Type: application/json' -d "$1" "$url"
}
test "$(put '{"stage":2,"words":["Moss"]}')" = 204
curl -fsS -b "$jar" "$url" | grep -q '"Moss"'
test "$(curl -fsS "$url")" = null
test "$(put '{"stage":99,"words":[]}')" = 400
echo 'Player progress smoke test passed'
