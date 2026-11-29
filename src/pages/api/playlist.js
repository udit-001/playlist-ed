import { Innertube } from 'youtubei.js/cf-worker';
import { readPlaylistItem } from '../../lib/playlistItem.js';
import { fetchPublishedDates } from '../../lib/playlistFeed.js';

// Reused across requests within the same isolate.
let clientPromise;

function getClient() {
    if (!clientPromise) {
        // Skips the player script, the only path needing an evaluator Workers forbid.
        clientPromise = Innertube.create({ retrieve_player: false });
    }
    return clientPromise;
}

function json(body, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            'content-type': 'application/json',
            'cache-control': 'no-store'
        }
    });
}

// Thumbnails arrive as several sizes; take the one closest to a target width.
function pickThumbnail(thumbnails, target = 480) {
    if (!Array.isArray(thumbnails)) return '';
    const usable = thumbnails.filter((t) => t && t.url);
    if (usable.length === 0) return '';
    return usable.reduce((best, t) =>
        Math.abs((t.width ?? 0) - target) < Math.abs((best.width ?? 0) - target) ? t : best
    ).url;
}

// total_items reads like "26 videos" or "1,234 videos".
function parseTotalItems(value) {
    const digits = String(value ?? '').replace(/[^\d]/g, '');
    if (digits === '') return null;
    return Number.parseInt(digits, 10);
}

const MAX_PAGES = 50;

export const prerender = false;

export async function GET({ url }) {
    const playlistId = url.searchParams.get('id');
    if (!playlistId) {
        return json({ error: 'Missing "id" query parameter.' }, 400);
    }

    let yt;
    try {
        yt = await getClient();
    }
    catch (error) {
        clientPromise = undefined;
        return json({ error: 'Playlist lookup is unavailable right now. Try again in a moment.', detail: String(error?.message ?? error) }, 502);
    }

    // Started alongside the lookup and awaited after it, so the feed adds no wall
    // time when the lookup is slower. It resolves to an empty map on failure.
    const publishedDates = fetchPublishedDates(playlistId);

    let first;
    try {
        first = await yt.getPlaylist(playlistId);
    }
    catch (error) {
        return json({ error: 'Could not load that playlist. It may be private or deleted.', detail: String(error?.message ?? error) }, 404);
    }

    const exactDates = await publishedDates;
    const info = first.info ?? {};

    // About 100 items per page, so page through to return long playlists whole.
    const now = Date.now();
    const videos = [];
    let page = first;
    for (let i = 0; i < MAX_PAGES && page; i++) {
        for (const item of page.items ?? []) {
            const video = readPlaylistItem(item, { now, publishedDates: exactDates });
            if (video) videos.push(video);
        }
        if (!page.has_continuation) break;
        try {
            page = await page.getContinuation();
        }
        catch {
            break;
        }
    }

    if (videos.length === 0) {
        return json({ error: 'That playlist has no videos.' }, 404);
    }

    const totalItems = parseTotalItems(info.total_items);

    return json({
        title: info.title ?? '',
        playlistId,
        author: info.author?.name ?? '',
        authorImg: info.author?.best_thumbnail?.url ?? info.author?.avatar_thumbnail_url ?? '',
        playlistThumbnail: pickThumbnail(info.thumbnails, 480),
        videoCount: totalItems ?? videos.length,
        recentVideo: videos[0].watchId,
        videos
    });
}
