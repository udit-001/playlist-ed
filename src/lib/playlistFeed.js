// Exact upload dates for the entries a playlist's RSS feed carries.
//
// The feed holds at most 15 entries, and it takes them from the top of the
// playlist in playlist order -- not the 15 newest. On a playlist whose owner put
// newest-first, that happens to be the newest slice; on an oldest-first course it
// is the opening lectures. So callers match by watchId and treat anything missing
// as "no exact date", never as "not recent".
//
// Never throws: a failed or malformed feed yields an empty map, and the caller
// falls back to the relative text on each item rather than failing the playlist.

const FEED_URL = 'https://www.youtube.com/feeds/videos.xml?playlist_id=';

// One request per playlist. The 30-minute cache keeps repeat loads cheap without
// making a weekly-updated course look stale for long.
const CACHE_SECONDS = 1800;

function readTag(chunk, name) {
    const match = new RegExp(`<${name}>([^<]+)</${name}>`).exec(chunk);
    return match ? match[1].trim() : null;
}

export async function fetchPublishedDates(playlistId, fetchFn = fetch) {
    try {
        const response = await fetchFn(FEED_URL + encodeURIComponent(playlistId), {
            headers: { 'user-agent': 'Mozilla/5.0 (compatible; Playlist-Ed)' },
            cf: { cacheEverything: true, cacheTtl: CACHE_SECONDS }
        });
        if (!response.ok) return new Map();

        const xml = await response.text();
        const dates = new Map();

        // Split before matching so a malformed entry cannot borrow its neighbour's
        // date. Both fields are plain ASCII, so no XML entity decoding is needed.
        for (const chunk of xml.split('<entry>').slice(1)) {
            const watchId = readTag(chunk, 'yt:videoId');
            const published = readTag(chunk, 'published');
            if (!watchId || !published) continue;

            const at = Date.parse(published);
            if (Number.isFinite(at)) dates.set(watchId, new Date(at).toISOString());
        }

        return dates;
    }
    catch {
        return new Map();
    }
}
