/** Reader presentation only. These labels never grant a source capability.
 * Call from the existing verified bundled, translation, or external-link path;
 * a URL, source name, licence string, or bookmark alone proves no fetch right.
 */
const labels = Object.freeze({
  included: Object.freeze({ label: 'Included', help: 'Pāli text included with this reader’s server. This does not download it into your browser.' }),
  online: Object.freeze({ label: 'Loads online', help: 'This published English source is requested only when you choose to read it. Internet and source availability are required.' }),
  publisher: Object.freeze({ label: 'Open publisher site', help: 'Opens the publisher’s website. This link does not fetch the work into the reader.' }),
});
const unknown = Object.freeze({ label: 'Access not verified', help: 'No reading or fetching permission is inferred. Review the source information.' });

export function sourceAccessLabel(mode) {
  return typeof mode === 'string' && Object.hasOwn(labels, mode) ? labels[mode] : unknown;
}
