// Reads one entry of a YouTube playlist into the shape the app uses.
//
// A playlist payload mixes renderers: PlaylistVideo carries typed fields
// (duration.seconds, video_info) while LockupView hides the same facts in metadata
// rows and thumbnail badges. Every difference between the two lives here, so a
// payload change is edited in one place instead of at each call site.
//
// The interface: hand it an entry, get back { name, watchId, duration, publishedAt },
// or null when the entry is not a video the app can play. Pass `publishedDates`
// (watchId -> ISO) when exact dates are available and they win over the text.

const SECONDS_PER_UNIT = {
    second: 1,
    s: 1,
    minute: 60,
    min: 60,
    m: 60,
    hour: 3600,
    h: 3600,
    day: 86400,
    d: 86400,
    week: 604800,
    w: 604800,
    month: 2629800, // 365.25 / 12
    mo: 2629800,
    year: 31557600, // 365.25 days
    y: 31557600
};

// Anchored on purpose. An unanchored /ago$/ matches "The University of Chicago",
// which YouTube leaks into metadata rows, and would sort a channel name as a date.
const RELATIVE_AGE = new RegExp(
    '^(?:(?:streamed|premiered|updated|started|published|posted)\\s+)?'
    + '(\\d+)\\s*'
    + `(${Object.keys(SECONDS_PER_UNIT).join('|')})s?`
    + '\\s+ago$',
    'i'
);

const DURATION_BADGE = /^(?:(\d+):)?(\d{1,2}):(\d{2})$/;

function firstText(...values) {
    for (const value of values) {
        const text = value?.toString?.() ?? value;
        if (typeof text === 'string' && text.trim() !== '') return text.trim();
    }
    return '';
}

// "3d ago" -> seconds of age; null for anything that is not an age.
function parseAge(text) {
    const match = RELATIVE_AGE.exec(firstText(text));
    if (!match) return null;

    const unit = SECONDS_PER_UNIT[match[2].toLowerCase()];
    return unit === undefined ? null : Number(match[1]) * unit;
}

// PlaylistVideo carries duration.seconds; LockupView puts "2:09:30" in a badge.
function readDuration(item) {
    const seconds = item.duration?.seconds;
    if (Number.isFinite(seconds) && seconds > 0) return seconds;

    for (const overlay of item.content_image?.overlays ?? []) {
        for (const badge of overlay?.badges ?? []) {
            const match = DURATION_BADGE.exec(firstText(badge?.text));
            if (match) {
                const [, hours, minutes, secs] = match;
                return (Number(hours ?? 0) * 3600) + (Number(minutes) * 60) + Number(secs);
            }
        }
    }

    return null;
}

// Upload dates arrive as relative text ("3d ago") unless the feed supplied an
// exact one; the text is approximate and only fit for ordering.
function readPublishedAt({ item, watchId, now, publishedDates }) {
    const exact = publishedDates?.get(watchId);
    if (exact) return exact;

    const rows = item.metadata?.metadata?.metadata_rows ?? [];
    const candidates = [
        ...rows.flatMap((row) => (row?.metadata_parts ?? []).map((part) => part?.text?.text)),
        item.video_info,
        item.accessibility_label
    ];

    for (const candidate of candidates) {
        const age = parseAge(candidate);
        if (age !== null) return new Date(now - age * 1000).toISOString();
    }

    return null;
}

export function readPlaylistItem(item, { now = Date.now(), publishedDates } = {}) {
    if (!item) return null;

    const isPlayable = item.content_type === undefined
        || item.content_type === 'VIDEO'
        || item.content_type === 'SHORT';

    const watchId = item.id ?? (isPlayable ? item.content_id : undefined);
    if (!watchId) return null;

    return {
        name: firstText(item.title, item.metadata?.title),
        watchId,
        duration: readDuration(item),
        publishedAt: readPublishedAt({ item, watchId, now, publishedDates })
    };
}
