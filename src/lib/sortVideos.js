// Ordering for the playlist sidebar and the Prev/Next buttons.
//
// One table serves the menu, the ordering and the helper line, so a label can
// never drift from the comparator that backs it. Two call sites depend on this:
// reordering it here reorders both, which is the whole point -- a sidebar sorted
// one way with Next jumping another way is the bug this module prevents.

const COLLATOR = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

// Missing values sort last in both directions rather than posing as zero or epoch.
function compareValues(a, b, direction) {
    if (a == null && b == null) return 0;
    if (a == null) return 1;
    if (b == null) return -1;
    if (a === b) return 0;
    return (a < b ? -1 : 1) * direction;
}

const timestamp = (video) => {
    const at = Date.parse(video.publishedAt ?? '');
    return Number.isFinite(at) ? at : null;
};

const duration = (video) => (Number.isFinite(video.duration) ? video.duration : null);

// Each comparator takes a prepared { video, index, done } entry.
const COMPARATORS = {
    'order-desc': (a, b) => b.index - a.index,
    'title-asc': (a, b) => COLLATOR.compare(a.video.name, b.video.name),
    'title-desc': (a, b) => COLLATOR.compare(b.video.name, a.video.name),
    'duration-asc': (a, b) => compareValues(duration(a.video), duration(b.video), 1),
    'duration-desc': (a, b) => compareValues(duration(a.video), duration(b.video), -1),
    'date-asc': (a, b) => compareValues(timestamp(a.video), timestamp(b.video), 1),
    'date-desc': (a, b) => compareValues(timestamp(a.video), timestamp(b.video), -1),
    'progress-asc': (a, b) => compareValues(a.done ? 1 : 0, b.done ? 1 : 0, 1),
    'progress-desc': (a, b) => compareValues(a.done ? 1 : 0, b.done ? 1 : 0, -1)
};

// `label` is the menu text; `phrase` completes "Showing all videos, …".
export const SORT_GROUPS = [
    {
        label: 'Order',
        modes: [
            { value: '', label: 'Playlist order', phrase: '' },
            { value: 'order-desc', label: 'Reversed', phrase: 'in reverse' }
        ]
    },
    {
        label: 'Title',
        modes: [
            { value: 'title-asc', label: 'A to Z', phrase: 'A to Z by title' },
            { value: 'title-desc', label: 'Z to A', phrase: 'Z to A by title' }
        ]
    },
    {
        label: 'Length',
        modes: [
            { value: 'duration-asc', label: 'Shortest first', phrase: 'shortest first' },
            { value: 'duration-desc', label: 'Longest first', phrase: 'longest first' }
        ]
    },
    {
        label: 'Upload date',
        modes: [
            { value: 'date-asc', label: 'Oldest first', phrase: 'oldest first' },
            { value: 'date-desc', label: 'Newest first', phrase: 'newest first' }
        ]
    },
    {
        label: 'Progress',
        modes: [
            { value: 'progress-asc', label: 'Incomplete first', phrase: 'incomplete first' },
            { value: 'progress-desc', label: 'Completed first', phrase: 'completed first' }
        ]
    }
];

const MODES = SORT_GROUPS.flatMap((group) =>
    group.modes.map((mode) => ({ ...mode, group: group.label }))
);

/** Menu entry for a stored value; the default entry when the value is unknown. */
export function sortMode(value) {
    return MODES.find((mode) => mode.value === value) ?? MODES[0];
}

/**
 * Copy of `videos` in the requested order. Ties fall back to playlist position, so
 * the list is stable across renders. An unknown mode yields playlist order.
 */
export function sortVideos(videos, mode, completed = []) {
    const compare = COMPARATORS[mode];
    const entries = (videos ?? []).map((video, index) => ({ video, index, done: false }));

    if (!compare) return entries.map((entry) => entry.video);

    const done = new Set(completed);
    for (const entry of entries) entry.done = done.has(entry.video.watchId);

    entries.sort((a, b) => compare(a, b) || a.index - b.index);
    return entries.map((entry) => entry.video);
}
