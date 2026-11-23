/**
 * Node resolve hook for the Poligon stations. They run in the browser, where `../../modules/<id>/…` climbs out of
 * the module folder to Foundry's `/modules/` URL space; on disk the same file sits three levels up. Only the
 * review generator registers this hook (sources/probes.mjs) — the stations themselves are untouched.
 */
const BROWSER = "../../modules/neuroshima-2026-overrides/";

export async function resolve(specifier, context, next) {
  return next(specifier.includes(BROWSER) ? specifier.replace(BROWSER, "../../../") : specifier, context);
}
