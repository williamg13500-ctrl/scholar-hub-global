#!/usr/bin/env bash
# Runs the staged learning-access migration and its tests against a THROWAWAY
# local Postgres cluster created under a temp folder. It never connects to the
# real backend: every PG* variable is cleared and only a local socket is used.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
for v in PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE PGSSLMODE PGSERVICE DATABASE_URL SUPABASE_DB_URL; do unset "$v" || true; done

WORK="$(mktemp -d /tmp/su-rls-XXXXXX)"
PORT=54329
cleanup() { pg_ctl -D "$WORK/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$WORK"; }
trap cleanup EXIT

initdb -D "$WORK/data" -U postgres -A trust >/dev/null
pg_ctl -D "$WORK/data" -o "-c listen_addresses='' -k $WORK -p $PORT" -w -l "$WORK/log" start >/dev/null
run() { psql -X -q -v ON_ERROR_STOP=1 -h "$WORK" -p "$PORT" -U postgres -d postgres "$@"; }

run -f "$ROOT/supabase/tests/fixtures/local_learning_schema.sql"
run -f "$ROOT/supabase/migrations_staged/001_secure_learning_rls.sql"
# Applying twice proves the migration is safe to re-run.
run -f "$ROOT/supabase/migrations_staged/001_secure_learning_rls.sql"
run -f "$ROOT/supabase/tests/01_learning_rls.sql"
