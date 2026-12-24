#!/usr/bin/env bash
# scripts/gate.sh — **THE GATE, RUN THROUGH THE BATTERY HARNESS, WITH A BOUND ON EVERY LEG** (D-111).
#
# WHY THIS FILE EXISTS. On 2026-12-21 the gate was a shell loop of `npm run …` calls with no bound. `verify:panes` printed four
# PASS rows and `[verify-panes] ALL CHECKS PASSED` and then never exited (its app's `ChildProcess` handle held the event loop);
# the loop's `run panes` never returned, and rich, gnosis, template, engine-lifecycle and `check` never ran — a night spent
# waiting for a verdict the log already carried.
#
# Every leg runs through `scripts/battery-run.mjs`, which asserts, PER LEG: a VERDICT line appears (`--require-verdict`), the
# process EXITS within `--grace` (30 s) of printing it, the EXIT CODE AGREES with the verdict, and the WALL CLOCK stays under
# `--timeout`. On a hang or a timeout the harness kills the leg's whole process group AND any process naming the leg's
# `--profile`, so the next leg never meets a stale app on the same fixed ports (D-108's class).
#
# TIMEOUTS — WHERE THEY LIVE (this table is the contract, and the DEFAULT is 900 s):
#   default 900 · check 1800 (five suites + two Electron halves) · rich 1500 · display/gnosis 1200 · panes/auth/event/
#   cascade-persist/template/engine-lifecycle/release/live-syntax-gate 600 · typecheck/paths/corpus-unit 300 ·
#   gnosis-unit 900 · battery-exit/bridge-capability-unit 120.
#   `live-syntax-gate` is 600 rather than the 900 default because its measured wall clock is ~65–215 s (an app boot plus two
#   real CDP presses and two key sequences), so 600 is a bound with room for a slow box and no room for a wedged one.
#   Override one leg with `GATE_TIMEOUT_<LEG>=…` (e.g. `GATE_TIMEOUT_CHECK=2400`).
#
# USAGE
#   bash scripts/gate.sh                 # every leg, sequential, one instance at a time
#   bash scripts/gate.sh panes display   # named legs only (the same runner, the same bounds)
#   GATE_KEEP_PROFILE=1 bash scripts/gate.sh
#                                        # the same legs, and the whole-check leg starts on the profile the last run left
#                                        # (D-112's repeat proof: a wiped run and a same-profile run must agree)
set -u
cd "$(dirname "$0")/.." || exit 1
LOG_DIR="${GATE_LOG_DIR:-/tmp/opencode/gate}"
mkdir -p "$LOG_DIR"
SUMMARY="$LOG_DIR/summary.txt"
: > "$SUMMARY"
FAILED=()

leg_timeout() {
  local name="$1"
  local key="GATE_TIMEOUT_$(echo "$name" | tr 'a-z-' 'A-Z_')"
  local override
  override=$(eval "printf '%s' \"\${$key:-}\"")
  if [ -n "$override" ]; then printf '%s' "$override"; return; fi
  case "$name" in
    battery-exit|bridge-capability-unit) printf '120' ;;
    check) printf '1800' ;;
    rich) printf '1500' ;;
    display-1|display-2|display) printf '1200' ;;
    gnosis) printf '1200' ;;
    typecheck|paths|corpus-unit) printf '300' ;;
    panes|auth|event|cascade-persist|template|engine-lifecycle|release|live-syntax-gate) printf '600' ;;
    *) printf '900' ;;
  esac
}

# run <leg> <profile|-> <require-verdict:yes|no> <command…>
run() {
  local name="$1"; shift
  local profile="$1"; shift
  local verdict="$1"; shift
  local timeout
  timeout=$(leg_timeout "$name")
  local file="$LOG_DIR/$name.log"
  local args=(scripts/battery-run.mjs --label "$name" --timeout "$timeout" --grace 30)
  [ "$verdict" = "yes" ] && args+=(--require-verdict)
  [ "$profile" != "-" ] && args+=(--profile "$profile")
  args+=(-- "$@")
  echo "=== $name (timeout ${timeout}s) ==="
  node "${args[@]}" > "$file" 2>&1
  local code=$?
  local passes
  passes=$(grep -cE "^  PASS" "$file" 2>/dev/null || true)
  local verdict_line
  verdict_line=$(grep -E "^\[battery-run\]" "$file" | tail -1)
  echo "  $name exit=$code passes=${passes:-0} ${verdict_line}"
  echo "$name exit=$code passes=${passes:-0} ${verdict_line}" >> "$SUMMARY"
  [ "$code" -ne 0 ] && FAILED+=("$name")
  return 0
}

want() {
  local name="$1"
  [ "${#SELECTED[@]}" -eq 0 ] && return 0
  local held
  for held in "${SELECTED[@]}"; do [ "$held" = "$name" ] && return 0; done
  return 1
}

SELECTED=("$@")
T0=$(date +%s)

# ---- THE HARNESS'S OWN PROOF FIRST: the fixtures that make a hang, a verdict/exit disagreement, a missing verdict and a
#      wall-clock wedge LOUD. Engine-free, ~20 s, and it runs before anything expensive. ------------------------------------
want battery-exit && run battery-exit - yes node scripts/verify-battery-exit-unit.mjs
want typecheck && run typecheck - no npm run typecheck
want paths && run paths - yes npm run verify:paths
want corpus-unit && run corpus-unit - yes npm run verify:corpus-unit
want bridge-capability-unit && run bridge-capability-unit - yes npm run verify:bridge-capability-unit
want gnosis-unit && run gnosis-unit - yes npm run verify:gnosis-unit

# ---- THE NODE BATTERIES (stdio boots) ---------------------------------------------------------------------------------
want verify && run verify - yes npm run verify
want auth && run auth - yes npm run verify:auth
want release && run release /tmp/opencode/verify-release-021 yes npm run verify:release
want cascade-persist && run cascade-persist - yes npm run verify:cascade-persist
want event && run event - yes npm run verify:event

# ---- THE ASSEMBLED-APP BATTERIES (HTTP + CDP; the app is torn down through the D-108 escalation before the verdict) -----
want panes && run panes profile-live yes npm run verify:panes
if want display; then
  run display-1 /tmp/opencode/verify-display-state yes npm run verify:display
  run display-2 /tmp/opencode/verify-display-state yes npm run verify:display
fi
want rich && run rich /tmp/opencode/verify-rich-caret yes npm run verify:rich
# THE DR-8 RULE-PAIR LEG (14 APP/assembled rows, `3756a52`): its rows are green, so its line lands here — `docs/L2/batteries/
# interface.md` §P1's sequencing rule (`F-08`). The profile argument is the leg's REAL boot path (`scripts/verify-live-syntax-gate.mjs`
# wipes and boots `/tmp/opencode/verify-live-syntax-gate`), because `battery-run.mjs` kills by `--profile` and a wrong string kills nothing.
want live-syntax-gate && run live-syntax-gate /tmp/opencode/verify-live-syntax-gate yes npm run verify:live-syntax-gate
want gnosis && run gnosis - yes npm run verify:gnosis
want template && run template - yes npm run verify:template
want engine-lifecycle && run engine-lifecycle profile-engine yes npm run verify:engine-lifecycle

# ---- THE WHOLE CHECK, ON A WIPED PROFILE ------------------------------------------------------------------------------
if want check; then
  # **THE SECOND FULL GATE RUNS ON THE SAME PROFILE** (D-112's proof): `GATE_KEEP_PROFILE=1` keeps whatever the previous run left
  # so the whole-check leg starts where the last one ended instead of on a wiped slate. The default stays the wipe — a fresh
  # profile is what most passes want, and an operator asking for the repeat has to say so.
  if [ "${GATE_KEEP_PROFILE:-0}" = "1" ]; then
    echo "=== check (profile KEPT — GATE_KEEP_PROFILE=1, timeout $(leg_timeout check)s) ==="
  else
    echo "=== check (profile wiped, timeout $(leg_timeout check)s) ==="
    rm -rf profile
  fi
  run check profile no npm run check
fi

T1=$(date +%s)
echo
echo "---- GATE SUMMARY ($((T1 - T0))s) ----"
cat "$SUMMARY"
if [ "${#FAILED[@]}" -gt 0 ]; then
  echo "GATE: FAILED — ${FAILED[*]}"
  exit 1
fi
echo "GATE: EVERY SELECTED LEG PASSED"
