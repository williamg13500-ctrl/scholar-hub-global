#!/usr/bin/env bash
# Runs the production learning-access migrations and its tests against a THROWAWAY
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
run -f "$ROOT/supabase/migrations/20261209090000_secure_learning_rls.sql"
# Applying twice proves the migration is safe to re-run.
run -f "$ROOT/supabase/migrations/20261209090000_secure_learning_rls.sql"
run -f "$ROOT/supabase/tests/01_learning_rls.sql"

# Approval lifecycle must be installed before lecture RLS because it replaces
# is_enrolled_in_course() with an active-status check.
run -f "$ROOT/supabase/migrations/20261209090100_approval_required_enrollment.sql"
run -f "$ROOT/supabase/migrations/20261209090100_approval_required_enrollment.sql"
run -f "$ROOT/supabase/migrations/20261209090200_server_authoritative_quizzes.sql"
run -f "$ROOT/supabase/migrations/20261209090200_server_authoritative_quizzes.sql"
run -f "$ROOT/supabase/migrations/20261209090300_lectures_signed_in_only.sql"
run -f "$ROOT/supabase/migrations/20261209090300_lectures_signed_in_only.sql"
run -f "$ROOT/supabase/migrations/20261209090400_active_enrollment_coursework_rls.sql"
run -f "$ROOT/supabase/migrations/20261209090400_active_enrollment_coursework_rls.sql"
run -f "$ROOT/supabase/migrations/20261209090500_server_authoritative_assignment_submissions.sql"
run -f "$ROOT/supabase/migrations/20261209090500_server_authoritative_assignment_submissions.sql"
run -f "$ROOT/supabase/tests/02_enrollment_approval_rls.sql"
