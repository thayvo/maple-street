#!/usr/bin/env bash
# Only create fresh random schemas on a disposable local MySQL. Uses the client's
# normal restricted option file for admin credentials. No drop or cleanup.
set -euo pipefail
: "${BASELINE_DLL:?provide d3948e4 api.dll}" "${ConnectionStrings__Maple:?local test DB connection without Database}"
port=${MYSQL_TEST_PORT:-3306}
[[ "$ConnectionStrings__Maple" == "Server=127.0.0.1;Port=$port;"* ]] || exit 1
export ASPNETCORE_URLS=http://127.0.0.1:8080
base=$ConnectionStrings__Maple
name=maple_test_$(python3 -c 'import secrets; print(secrets.token_hex(6))')
work=$(mktemp -d)
echo "Fixture directory $work, schema $name"
args=(-h127.0.0.1 -P"$port" -u"${MYSQL_TEST_USER:-root}")
sql(){ mysql "${args[@]}" "$@"; }
stop(){ if [[ -n ${pid:-} ]]; then kill "$pid" || true; wait "$pid" || true; unset pid; fi; }
trap stop EXIT
check(){
    local mode=$1 schema=$2 dll=api/bin/Debug/net10.0/api.dll
    if [[ $mode == seed || $mode == rollback ]]; then dll=$BASELINE_DLL; fi
    ConnectionStrings__Maple="$base;Database=$schema" dotnet "$dll" >"$work/$mode.log" 2>&1 &
    pid=$!
    for _ in {1..60}; do
        kill -0 "$pid"
        if curl -fsS http://127.0.0.1:8080/api/me >/dev/null 2>&1; then break; fi
        sleep .5
    done
    if [[ $mode == empty ]]; then MAPLE_TEST_DATABASE="$schema" python3 tests/backend/edge.py; else python3 tests/backend/legacy.py "$mode" "$work/accounts"; fi
    stop
}
sql -e "CREATE DATABASE $name; CREATE DATABASE ${name}_empty; CREATE DATABASE ${name}_copy"
check empty "${name}_empty"
check seed "$name"
# Simulate interruption after the first DDL, before the migration marker.
sed '/^);/q' api/Migrations/001.sql | sql "$name"
check upgrade "$name"
check repeat "$name"
check rollback "$name"
check reupgrade "$name"
mysqldump "${args[@]}" --single-transaction --no-tablespaces --set-gtid-purged=OFF "$name" >"$work/test.sql"
sql "${name}_copy" <"$work/test.sql"
check restored "${name}_copy"
test "$(sql -N "$name" -e 'SELECT COUNT(*) FROM legacy_save_imports WHERE JSON_CONTAINS(original,JSON_QUOTE("unknown"),"$.completed")')" = 7
echo "PASS empty, partial DDL, upgrade, rerun, rollback, restore and unresolved IDs"
