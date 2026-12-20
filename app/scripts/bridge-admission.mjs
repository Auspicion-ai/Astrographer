// scripts/bridge-admission.mjs — **THE `/batch` ADMISSION, AS ONE PURE DECISION.**
//
// WHY THIS IS A MODULE OF ITS OWN. The transport host (`scripts/gnosis-bridge.mjs`) is the ONE place in this deployment where a
// loopback client can speak to the engine WITHOUT passing a module: no `ctx.auth`, no op allowlist, no local refusal. `POST
// /batch` is the engine's COMMIT surface (`../Gnosis/docs/consumer-batch-guide.md` §5/§6), so the bridge has to decide — and a
// decision that only exists inside a script cannot be driven by a test without booting an engine. Extracting it makes the
// rule MEASURABLE twice: exhaustively here (through `verify-gnosis-unit.mjs`, engine-free) and end-to-end through the real
// proxy (`verify-gnosis-live.mjs`: the default refusal AND the opt-in positive).
//
// THE RULE (`SPEC-batched-commit` §10.3's second leg, §13 AS BUILT):
//
//   · **the arm is DELIBERATE and OFF BY DEFAULT.** A deployment that has not opted in consumes `/batch` as a PREVIEW only —
//     `payload.dryRun` must be `true`. The wire's own default is the OPPOSITE (`None => false`, `batch.rs:224-233`), so a body
//     that OMITS the flag is a COMMIT on the wire and is refused here for exactly the same reason an explicit `false` is:
//     absence is not a preview.
//   · **the opt-in is ONE env value with ONE spelling**: `PROVIDENT_ALLOW_BATCH_COMMIT=1`. Any other value (`true`, `yes`, a
//     space) is not the opt-in — an admissions switch that accepted five spellings would be five switches.
//   · **even opted in, the arm admits ONE shape**: POST with an EXPLICIT `payload.dryRun === false`. The wire's silent default
//     stays refused, because a client that meant to commit can say so and a client that said nothing has not.
//   · **the method check comes first** (405 `bridge_method_refused`) on every deployment: the route is POST-only in both modes.
//
// The refusal WORD is the existing `bridge_commit_refused` (403), extended to NAME the env in its sentence — the reason a
// deployment would ever see it is "nobody set `PROVIDENT_ALLOW_BATCH_COMMIT=1`", and a refusal that does not say so leaves an
// operator editing a script instead of setting a documented switch.
export const BATCH_COMMIT_ENV = 'PROVIDENT_ALLOW_BATCH_COMMIT'
export const BATCH_COMMIT_ENV_VALUE = '1'

/**
 * The `/batch` admission. Returns `{allow:true}` for a body the host may forward, or
 * `{allow:false, status, code, message}` — the refusal the proxy answers verbatim.
 *
 * `input` is `{env, method, body}`: the process environment (a plain object; the caller passes `process.env`), the request
 * method, and the request body as the STRING that arrived (never a parsed object — the host forwards bytes, so the decision is
 * made on the bytes a client actually sent).
 */
export function batchAdmission(input) {
  const held = input !== null && typeof input === 'object' ? input : {}
  const env = held.env !== null && typeof held.env === 'object' ? held.env : {}
  const method = typeof held.method === 'string' ? held.method : ''
  const body = typeof held.body === 'string' ? held.body : ''
  if (method !== 'POST') {
    return {
      allow: false,
      status: 405,
      code: 'bridge_method_refused',
      message: 'the batch route is POST-only: this host forwards it under a body, and a batch is asked for with a POST',
    }
  }
  let envelope = null
  try { envelope = JSON.parse(body) } catch (error) { envelope = null }
  const payload = envelope !== null && typeof envelope === 'object' && !Array.isArray(envelope) && envelope.payload !== null && typeof envelope.payload === 'object' && !Array.isArray(envelope.payload) ? envelope.payload : null
  const dryRun = payload === null ? undefined : payload.dryRun
  // A BODY THAT IS NOT A BATCH ENVELOPE IS NAMED AS SUCH: an empty body, a truncated one, `[]`, `null` or a `payload` that is not an
  // object would otherwise be refused with the COMMIT sentence — a diagnosis about a commit for something that is not a batch at
  // all (the engine would have answered 400 `validation_error`). Still a refusal, still nothing forwarded, but the fault's name.
  if (payload === null) {
    return {
      allow: false,
      status: 403,
      code: 'bridge_commit_refused',
      message: 'this body is not a batch envelope (no `payload` object), so it is neither a preview nor a commit and is not '
        + 'forwarded: a batch is `{schemaVersion, idFormat, payload:{operations, atomic, dryRun}}`, and this host forwards a preview '
        + '(`payload.dryRun:true`) unless the deployment sets `' + BATCH_COMMIT_ENV + '=' + BATCH_COMMIT_ENV_VALUE + '` and the body '
        + 'says `payload.dryRun:false` explicitly',
    }
  }
  // A PREVIEW IS ALWAYS ADMITTED: it writes nothing anywhere (the wire rolls its own executor back, guide §6).
  if (dryRun === true) return { allow: true }
  // A COMMIT IS ADMITTED ONLY BY AN EXPLICIT OPT-IN *AND* AN EXPLICIT BODY: one shape, one spelling, no omission.
  if (dryRun === false && env[BATCH_COMMIT_ENV] === BATCH_COMMIT_ENV_VALUE) return { allow: true }
  return {
    allow: false,
    status: 403,
    code: 'bridge_commit_refused',
    message: 'this deployment consumes the batch route as a PREVIEW only: `payload.dryRun` must be `true`. A COMMIT — an explicit '
      + '`payload.dryRun:false`, or a body that omits the flag (the wire defaults an omitted `dryRun` to a COMMIT) — is admitted '
      + 'only when the deployment opts in by setting `' + BATCH_COMMIT_ENV + '=' + BATCH_COMMIT_ENV_VALUE + '` in the environment '
      + 'the bridge is started with. This deployment has not, so a loopback client cannot commit around the module. '
      + 'Nothing was forwarded to the engine',
  }
}
