#!/usr/bin/env bash
# Aplica migración + seed en un PostgreSQL 16 temporal y ejecuta las pruebas RLS.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
PGBIN="${PGBIN:-/usr/lib/postgresql/16/bin}"
DATA="$(mktemp -d)"
PORT="${PGPORT_TEST:-54329}"
RUN_AS=()
if [ "$(id -u)" = "0" ]; then chown postgres "$DATA"; RUN_AS=(runuser -u postgres --); fi
cleanup() { "${RUN_AS[@]}" "$PGBIN/pg_ctl" -D "$DATA" stop -m fast >/dev/null 2>&1 || true; rm -rf -- "$DATA"; }
trap cleanup EXIT
"${RUN_AS[@]}" "$PGBIN/initdb" -D "$DATA" -U postgres >/dev/null
"${RUN_AS[@]}" "$PGBIN/pg_ctl" -D "$DATA" -o "-p $PORT -k /tmp" -l "$DATA/log" start >/dev/null
sleep 1
PSQL=("${RUN_AS[@]}" "$PGBIN/psql" -h /tmp -p "$PORT" -U postgres -v ON_ERROR_STOP=1 -q)
"${PSQL[@]}" -c "create database paymex_test"
"${PSQL[@]}" -d paymex_test -f "$ROOT/supabase/tests/auth_stub.sql"
"${PSQL[@]}" -d paymex_test -f "$ROOT/supabase/migrations/20261208000000_paymex_user_app.sql"
"${PSQL[@]}" -d paymex_test -f "$ROOT/supabase/seed.sql"
"${PSQL[@]}" -d paymex_test -f "$ROOT/supabase/tests/rls_test.sql"
echo "RLS y CRUD: todas las pruebas pasaron."
