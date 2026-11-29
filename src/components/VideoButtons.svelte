<div class="row mt-3">
    <div class="d-flex justify-content-between position-relative" class:flex-row-reverse={loading}>
        <a href="./{$prevVideo}" type="button" class="btn btn-primary btn-lg" class:d-none={$prevVideo === ""}>
            <i class="fa-solid fa-chevron-left"></i> Previous
        </a>
        <slot />
        <a href="./{$nextVideo}" type="button" class="btn btn-primary btn-lg" class:d-none={$nextVideo === ""}>
            Next <i class="fa-solid fa-chevron-right"></i>
        </a>
        <span class="placeholder placeholder-lg placeholder-wave bg-primary p-3" class:specific-w-150={loading} class:d-none={!loading}></span>
    </div>
</div>

<script>
    import { lessons, sidebarQuery, completedVideos, prevVideo, nextVideo } from '../store/state.js';
    import { sidebarSort } from '../store/sort.js';
    import { sortVideos } from '../lib/sortVideos.js';
    export let loading;
    export let videoId;

    // Neighbours follow the visible order, so Next never jumps to a video that is
    // not next on screen. The completed/incomplete filter is deliberately not
    // applied: marking the current video complete would otherwise move the very
    // buttons you are about to press.
    $: {
        if(Object.keys($lessons).length !== 0){
            const queryset = $sidebarQuery !== ""
                ? $lessons['videos'].filter(item => item.name.toLowerCase().includes($sidebarQuery.toLowerCase()))
                : $lessons['videos'];

            const ordered = sortVideos(queryset, $sidebarSort, $completedVideos);
            const currentIndex = ordered.findIndex(item => item['watchId'] == videoId);
            $prevVideo = "";
            $nextVideo = "";

            if (currentIndex > 0) {
                $prevVideo = ordered[currentIndex - 1]['watchId'];
            }
            if (currentIndex >= 0 && currentIndex < ordered.length - 1) {
                $nextVideo = ordered[currentIndex + 1]['watchId'];
            }
            if($nextVideo !== "" && $sidebarQuery !== ""){
                $nextVideo = $nextVideo + "?q=" + $sidebarQuery;
            }
            if($prevVideo !== "" && $sidebarQuery !== ""){
                $prevVideo = $prevVideo + "?q=" + $sidebarQuery;
            }
        }
    }
</script>
