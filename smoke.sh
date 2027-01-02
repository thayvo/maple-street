#!/bin/sh
set -eu
url="${BASE_URL:-http://127.0.0.1:8080}/api/save"
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
jar="$dir/cookies"

# Keep large test payloads out of command-line arguments.
put() {
  curl -sS -o /dev/null -w '%{http_code}' -b "$jar" -X PUT \
    -H 'Content-Type: application/json' --data-binary @- "$url"
}
read_save() {
  curl -fsS -b "$jar" "$url" > "$dir/save"
}
notebook() {
  awk -v count="$1" 'BEGIN {
    printf "{\"stage\":6,\"words\":["
    for (i = 1; i <= count; i++)
      printf "%s\"word%04d\"", (i == 1 ? "" : ","), i
    printf ",\" WORD0001 \"]}"
  }'
}

# Legacy clients use title-case object names and the same stage/words schema.
test "$(curl -fsS -c "$jar" "$url")" = null
test "$(echo '{"stage":2,"words":["Moss","moss"," Pickup truck "]}' | put)" = 204
read_save
grep -q '"Moss"' "$dir/save"
grep -q '"Pickup truck"' "$dir/save"
if grep -q '"moss"' "$dir/save"; then exit 1; fi
test "$(curl -fsS "$url")" = null

# A second spelling of an existing entry must fit even at the limit.
test "$(notebook 5000 | put)" = 204
read_save
test "$(grep -o '"word[0-9]*"' "$dir/save" | wc -l | tr -d ' ')" = 5000
grep -q '"word5000"' "$dir/save"
grep -q '"stage":[[:space:]]*6' "$dir/save"
cp "$dir/save" "$dir/before"

for n in 4999 5001 5029 10000; do
  test "$(notebook "$n" | put)" = 204
  read_save
  test "$(grep -o '"word[0-9]*"' "$dir/save" | wc -l | tr -d ' ')" = "$n"
done
cp "$dir/save" "$dir/before"
test "$(notebook 10001 | put)" = 400
for invalid in \
  '{"stage":99,"words":[]}' \
  '{"stage":2,"words":null}' \
  '{"stage":2,"words":[null]}' \
  '{"stage":2,"words":["   "]}' \
  '{"stage":2,"words":["1234567890123456789012345678901234567890123456"]}'
do
  test "$(echo "$invalid" | put)" = 400
done
read_save
cmp "$dir/before" "$dir/save"
test "$(echo '{"stage":0,"words":[]}' | put)" = 204
echo 'Player progress smoke test passed (10,000 words)'
