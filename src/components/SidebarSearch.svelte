<div class="filter-docs sticky-top p-3">
    <div class="input-group">
    <input type="text" class="form-control" placeholder="Search videos" aria-label="Search videos" bind:value={$sidebarQuery} aria-describedby="search-help-block">
    <button type="button" class="btn btn-secondary" aria-label="Clear search" on:click={clearQuery} aria-expanded="false" class:d-none={$sidebarQuery === ""} class:rounded={$sidebarQuery === ""}>
        <i class="bi bi-x"></i>
    </button>
    <SidebarFilter />
    <SidebarSort />
    </div>
    <div id="search-help-block" class="form-text text-center">
        {filteredText}
    </div>
</div>

<script>
    import { sidebarQuery, sidebarFilter } from "../store/state";
    import { sidebarSort } from "../store/sort";
    import { navigate } from "astro:transitions/client";
    import SidebarFilter from "./SidebarFilter.svelte";
    import SidebarSort from "./SidebarSort.svelte";
    import { sortMode } from "../lib/sortVideos";

    $: filterPhrase = $sidebarFilter === "completed"
        ? "completed videos"
        : $sidebarFilter === "incomplete"
            ? "incomplete videos"
            : "all videos";

    $: sortPhrase = sortMode($sidebarSort).phrase;

    $: filteredText = ["Showing " + filterPhrase, sortPhrase].filter(Boolean).join(", ");

    function clearQuery(){
        $sidebarQuery = "";
        navigate("?q=");
    }
</script>

<style>
    .filter-docs{
        background-color: var(--bs-sidebar-bg);
    }
</style>
