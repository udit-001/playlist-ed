// One remembered sort per playlist.
//
// Sorting is a way of reading a particular list: "A to Z" suits one course and
// "oldest first" fixes another whose order runs backwards. A single shared value
// meant sorting elsewhere silently replaced that choice, so the preference is
// keyed by playlistId and a playlist that was never sorted opens in its own order.
//
// The write goes through setSidebarSort rather than a two-way binding, so loading
// a playlist can never persist a value the user did not choose.

import { computed } from 'nanostores';
import { persistentAtom } from '@nanostores/persistent';
import { lessons } from './state.js';

const playlistSorts = persistentAtom('playlistSorts', {}, {
    encode: JSON.stringify,
    decode: JSON.parse
});

/** Sort mode for the playlist on screen; '' means the playlist's own order. */
export const sidebarSort = computed(
    [playlistSorts, lessons],
    (sorts, playlist) => sorts[playlist?.playlistId] ?? ''
);

/**
 * Remember the sort for the playlist on screen. Callers say what they want, not
 * which playlist they are on: the key is derived from the same store the read
 * uses, so a stale id can never be written.
 */
export function setSidebarSort(value) {
    const playlistId = lessons.get()?.playlistId;
    if (!playlistId) return;

    const next = { ...playlistSorts.get() };
    if (value) next[playlistId] = value;
    else delete next[playlistId];

    playlistSorts.set(next);
}
