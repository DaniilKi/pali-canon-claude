/** Finite compatibility gates for independently reviewed citation boundary repairs.
 * A bare old numeric position cannot identify its edition of the citation index.
 * These checks never migrate a locator or personal data to another passage.
 */
export const APADANA_PAIR_SOURCE_COMMIT = '2d134ff9ef60f70a1eb03c9370580228811a3070';
export const APADANA_PAIR_LOCATOR_REVISION = APADANA_PAIR_SOURCE_COMMIT + '-apadana-thera105-106-v1';
export const APADANA_PAIR_INDEX_REVISION = 'apadana-thera105-106-v1';
export const isApadanaPair = id => id === 'tha-ap107' || id === 'tha-ap108';
export const isRepairedApadanaPair = (id, revision) => isApadanaPair(id) && typeof revision === 'string' && revision.endsWith('-' + APADANA_PAIR_INDEX_REVISION);

/** Closed, reviewed citation namespaces. Never infer a revision from an ID pattern. */
export const APADANA_FOUR_INDEX_REVISION = 'apadana-thera333-336-v1';
export const APADANA_FOUR_LOCATOR_REVISION = APADANA_PAIR_SOURCE_COMMIT + '-' + APADANA_FOUR_INDEX_REVISION;
/** Three exact newly reviewed pairs; do not infer intervening or adjacent IDs. */
export const APADANA_SIX_INDEX_REVISION = 'apadana-thera340-341-343-344-346-347-v1';
export const APADANA_SIX_LOCATOR_REVISION = APADANA_PAIR_SOURCE_COMMIT + '-' + APADANA_SIX_INDEX_REVISION;
/** Five reviewed pairs only; neither an ordinal range nor a personal-data migration. */
export const APADANA_TEN_INDEX_REVISION = 'apadana-thera-next10-v1';
export const APADANA_TEN_LOCATOR_REVISION = APADANA_PAIR_SOURCE_COMMIT + '-' + APADANA_TEN_INDEX_REVISION;
/** Reserved future intent only. Bind the same reviewed namespace in the Python helper.
 * This invalid marker cannot authorize a repaired read while reservation remains.
 */
export const APADANA_FRUIT_INDEX_REVISION = 'apadana-thera389-390-v1';
export const APADANA_FRUIT_LOCATOR_REVISION = APADANA_PAIR_SOURCE_COMMIT + '-' + APADANA_FRUIT_INDEX_REVISION;
/** Exact independently reviewed 29-owner cohort; no inferred neighbours or migration. */
export const APADANA_BOUNDARY29_INDEX_REVISION = 'apadana-thera-boundary29-v1';
export const APADANA_BOUNDARY29_LOCATOR_REVISION = APADANA_PAIR_SOURCE_COMMIT + '-' + APADANA_BOUNDARY29_INDEX_REVISION;
export const REPAIRED_CANONICAL_LOCATORS = Object.freeze({
  'tha-ap107': APADANA_PAIR_LOCATOR_REVISION, 'tha-ap108': APADANA_PAIR_LOCATOR_REVISION,
  'tha-ap333': APADANA_FOUR_LOCATOR_REVISION, 'tha-ap334': APADANA_FOUR_LOCATOR_REVISION,
  'tha-ap335': APADANA_FOUR_LOCATOR_REVISION, 'tha-ap336': APADANA_FOUR_LOCATOR_REVISION,
  'tha-ap340': APADANA_SIX_LOCATOR_REVISION, 'tha-ap341': APADANA_SIX_LOCATOR_REVISION,
  'tha-ap343': APADANA_SIX_LOCATOR_REVISION, 'tha-ap344': APADANA_SIX_LOCATOR_REVISION,
  'tha-ap346': APADANA_SIX_LOCATOR_REVISION, 'tha-ap347': APADANA_SIX_LOCATOR_REVISION,
  'tha-ap348': APADANA_TEN_LOCATOR_REVISION, 'tha-ap349': APADANA_TEN_LOCATOR_REVISION,
  'tha-ap374': APADANA_TEN_LOCATOR_REVISION, 'tha-ap375': APADANA_TEN_LOCATOR_REVISION,
  'tha-ap423': APADANA_TEN_LOCATOR_REVISION, 'tha-ap424': APADANA_TEN_LOCATOR_REVISION,
  'tha-ap426': APADANA_TEN_LOCATOR_REVISION, 'tha-ap427': APADANA_TEN_LOCATOR_REVISION,
  'tha-ap428': APADANA_TEN_LOCATOR_REVISION, 'tha-ap429': APADANA_TEN_LOCATOR_REVISION,
  'tha-ap389': APADANA_FRUIT_LOCATOR_REVISION, 'tha-ap390': APADANA_FRUIT_LOCATOR_REVISION,
  'tha-ap160': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap161': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap381': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap382': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap462': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap463': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap467': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap468': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap484': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap485': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap494': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap495': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap500': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap501': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap504': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap505': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap508': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap509': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap510': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap511': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap521': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap522': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap531': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap532': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap546': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap547': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap550': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap551': APADANA_BOUNDARY29_LOCATOR_REVISION,
  'tha-ap552': APADANA_BOUNDARY29_LOCATOR_REVISION,
});
export const requiredCanonicalRevision = id => Object.hasOwn(REPAIRED_CANONICAL_LOCATORS, id) ? REPAIRED_CANONICAL_LOCATORS[id] : null;
export const isRepairedCanonical = (id, revision) => requiredCanonicalRevision(id) !== null && revision === requiredCanonicalRevision(id);
export const isCanonicalReopenRoute = route => typeof route === 'string' && Object.keys(REPAIRED_CANONICAL_LOCATORS).some(id => route === '#read?uid=' + id);
export function canonicalReopenRoute(args, id) {
  return requiredCanonicalRevision(id) ? '#read?' + new URLSearchParams({ uid: id }) : null;
}

export function assertCanonicalLocator(id, revision, { expected, positional = false } = {}) {
  if ((id === 'tha-ap389' || id === 'tha-ap390') && APADANA_FRUIT_INDEX_REVISION.startsWith('PENDING_')) {
    const error = Error('This boundary proposal has no independently assigned locator namespace.');
    error.code = 'READING_SOURCE_CHANGED'; throw error;
  }
  if (requiredCanonicalRevision(id) && !isRepairedCanonical(id, revision)) {
    const error = Error('The reviewed citation mapping is unavailable or changed. Reopen the whole current text explicitly; no saved position or note was moved.');
    error.code = 'READING_SOURCE_CHANGED'; error.reopen = canonicalReopenRoute(null, id); throw error;
  }
  if (expected !== undefined && expected !== revision) {
    const error = Error('The source or citation mapping revision changed. Reopen the whole current text explicitly and compare its source positions; no replacement wording was displayed and no saved reference or note was moved.');
    error.code = 'READING_SOURCE_CHANGED';
    if (isRepairedCanonical(id, revision)) error.reopen = canonicalReopenRoute(null, id);
    throw error;
  }
  if (positional && expected === undefined && isRepairedCanonical(id, revision)) {
    const error = Error('This unversioned numeric position is ambiguous after the reviewed Apadāna boundary repair. Reopen the whole current text explicitly, then use a returned source-pinned reading link. Keep old citations and personal notes for separate review; no passage or note was substituted.');
    error.code = 'READING_LOCATOR_AMBIGUOUS'; error.reopen = canonicalReopenRoute(null, id); throw error;
  }
}

/** Whole-unit review is a new read, never approval to rebind the old position. */
export function pairedReopenRoute(args, id) {
  if (!isApadanaPair(id)) return null;
  return '#read?' + new URLSearchParams({ uid: id });
}
