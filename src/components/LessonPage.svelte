<Header {loading} {videoId} />
<div class="container-fluid mt-3">
    <div class="row">
        <div class="col-lg-12">
            <VideoEmbed {loading} {videoId}/>
        </div>
      </div>
    <VideoButtons {loading} {videoId}>
        <MarkCompleted {loading} {videoId}/>
    </VideoButtons>
<Sidebar {loading} {videoId}/>
</div>

<script>
    import { onMount } from 'svelte';
    import { fetchPlaylist, addRecentVideo } from '../store/playlist.js';
    import { lessons, sidebarQuery, completedVideos, toastMessage } from '../store/state.js';
    import MarkCompleted from './MarkCompleted.svelte'
    import VideoEmbed from './VideoEmbed.svelte';
    import Sidebar from './Sidebar.svelte';
    import VideoButtons from './VideoButtons.svelte';
    import Header from './Header.svelte';
    import { navigate } from 'astro:transitions/client';

    export let playlistId;
    export let videoId;
    export let query;

    var loading = true;

	// Prev/Next are derived from the visible order in VideoButtons, so this page only
	// loads the playlist and restores progress.
	onMount(async () => {
        if(playlistId !== undefined){
            try{
                if(Object.keys($lessons).length === 0 || $lessons['playlistId'] !== playlistId){
                    $lessons = await fetchPlaylist(playlistId);
                    loading = false;
                    $completedVideos = [];
                }
                else{
                    loading = false;
                    $completedVideos = $lessons['completed'];
                }
                if(query !== undefined){
                    var search = new URLSearchParams(query);
                    if(typeof search.get("q") == "string"){
                        $sidebarQuery = search.get("q");
                    }
                }
                addRecentVideo(playlistId, videoId);
            }
            catch{
                $toastMessage = "We couldn't load that playlist. Taking you back to your playlists.";
                setTimeout(function() { navigate("/") }, 5000);
            }
        }
    });
</script>
